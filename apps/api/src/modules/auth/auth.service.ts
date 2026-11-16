import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Role, AuditAction, IssuerCategory, IssuerTrustTier, VerificationReviewStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  private readonly bcryptSaltRounds = 10;
  private readonly refreshTokenExpiryDays = 7;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Register a new user with secure password hashing and institution validation.
   */
  async register(
    dto: RegisterDto,
    meta?: { ip?: string; userAgent?: string; performedById?: string },
  ) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    let institutionId: string | null = null;

    if (dto.role !== Role.SUPER_ADMIN) {
      if (dto.institutionCode) {
        const institution = await this.prisma.institution.findUnique({
          where: { code: dto.institutionCode },
        });

        if (!institution || !institution.isActive) {
          throw new NotFoundException(`Active institution with code '${dto.institutionCode}' not found`);
        }
        institutionId = institution.id;
      } else if (dto.role !== Role.ISSUER) {
        // Individual issuers are permitted without an institution code; other roles require an institution
        throw new BadRequestException('Institution code is required for institutional student and admin accounts');
      }
    }

    // Hash password with bcrypt - NEVER store plaintext passwords
    const passwordHash = await bcrypt.hash(dto.password, this.bcryptSaltRounds);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role ?? Role.STUDENT,
        matricNumber: dto.matricNumber,
        walletAddress: dto.walletAddress,
        institutionId,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        matricNumber: true,
        walletAddress: true,
        institutionId: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Auto-provision initial IssuerProfile if user registered as an individual ISSUER
    if (user.role === Role.ISSUER && !institutionId) {
      const fullName = `${user.firstName} ${user.lastName}`.trim();
      const baseSlug = fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'educator';
      const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;

      await this.prisma.issuerProfile.create({
        data: {
          category: IssuerCategory.INDIVIDUAL,
          displayName: fullName,
          slug,
          contactEmail: user.email,
          trustTier: IssuerTrustTier.TIER_0_REGISTERED,
          verificationStatus: VerificationReviewStatus.NOT_SUBMITTED,
          userId: user.id,
        },
      });
    } else if (institutionId) {
      // Ensure the associated institution has an IssuerProfile
      const existingProfile = await this.prisma.issuerProfile.findUnique({
        where: { institutionId },
      });
      if (!existingProfile) {
        const institution = await this.prisma.institution.findUnique({
          where: { id: institutionId },
        });
        if (institution) {
          const baseSlug = institution.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'institution';
          const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
          await this.prisma.issuerProfile.create({
            data: {
              category: IssuerCategory.ORGANISATION,
              displayName: institution.name,
              slug,
              contactEmail: user.email,
              website: institution.website,
              logoUrl: institution.logoUrl,
              trustTier: IssuerTrustTier.TIER_0_REGISTERED,
              verificationStatus: VerificationReviewStatus.NOT_SUBMITTED,
              institutionId: institution.id,
            },
          });
        }
      }
    }

    // Record audit log
    await this.auditService.log({
      action: AuditAction.USER_CREATED,
      performedById: meta?.performedById || user.id,
      institutionId: user.institutionId ?? undefined,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        registeredUserId: user.id,
        role: user.role,
        email: user.email,
      },
    });

    return user;
  }

  /**
   * Authenticate credentials, issue access token and cryptographically secure refresh token.
   */
  async login(
    dto: LoginDto,
    meta?: { ip?: string; userAgent?: string },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            code: true,
            isActive: true,
          },
        },
      },
    });

    const invalidCredentialsMessage = 'Invalid email or password';

    if (!user || !user.isActive) {
      await this.auditService.log({
        action: AuditAction.AUTH_LOGIN_FAILED,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: { attemptedEmail: dto.email, reason: 'User not found or inactive' },
      });
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    // Verify password hash
    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      await this.auditService.log({
        action: AuditAction.AUTH_LOGIN_FAILED,
        performedById: user.id,
        institutionId: user.institutionId ?? undefined,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: { attemptedEmail: dto.email, reason: 'Password mismatch' },
      });
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    // Generate JWT access token
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      institutionId: user.institutionId,
    };

    const accessToken = this.jwtService.sign(payload);

    // Generate cryptographically secure refresh token
    const rawRefreshToken = crypto.randomBytes(48).toString('hex');
    const tokenHash = this.hashRefreshToken(rawRefreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.refreshTokenExpiryDays);

    // Store hashed refresh token in database (never plaintext)
    await this.prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
        isRevoked: false,
      },
    });

    // Record login success in audit log
    await this.auditService.log({
      action: AuditAction.AUTH_LOGIN_SUCCESS,
      performedById: user.id,
      institutionId: user.institutionId ?? undefined,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        role: user.role,
      },
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        institutionId: user.institutionId,
        institution: user.institution,
        matricNumber: user.matricNumber,
        walletAddress: user.walletAddress,
      },
    };
  }

  /**
   * Rotate refresh token with reuse detection.
   * If an already-revoked refresh token is presented, REUSE IS DETECTED
   * and all active sessions for that user are immediately invalidated.
   */
  async rotateRefreshToken(
    rawRefreshToken: string,
    meta?: { ip?: string; userAgent?: string },
  ) {
    const tokenHash = this.hashRefreshToken(rawRefreshToken);

    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            institutionId: true,
            isActive: true,
          },
        },
      },
    });

    if (!tokenRecord) {
      await this.auditService.log({
        action: AuditAction.AUTH_LOGIN_FAILED,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: { reason: 'Refresh token not found' },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    // --- REUSE DETECTION ---
    if (tokenRecord.isRevoked) {
      // Token reuse detected! Revoke all tokens for this user immediately!
      await this.prisma.refreshToken.updateMany({
        where: { userId: tokenRecord.userId },
        data: { isRevoked: true },
      });

      await this.auditService.log({
        action: AuditAction.AUTH_REFRESH_REUSE_DETECTED,
        performedById: tokenRecord.userId,
        institutionId: tokenRecord.user.institutionId ?? undefined,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          securityAlert: 'Refresh token reuse detected. All user sessions invalidated.',
          reusedTokenId: tokenRecord.id,
        },
      });

      throw new UnauthorizedException(
        'Security alert: Refresh token reuse detected. All active sessions have been invalidated. Please log in again.',
      );
    }

    // Check expiry
    if (tokenRecord.expiresAt < new Date()) {
      await this.prisma.refreshToken.update({
        where: { id: tokenRecord.id },
        data: { isRevoked: true },
      });
      throw new UnauthorizedException('Refresh token has expired. Please log in again.');
    }

    if (!tokenRecord.user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    // Revoke the used refresh token
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { isRevoked: true },
    });

    // Issue new refresh token
    const newRawRefreshToken = crypto.randomBytes(48).toString('hex');
    const newTokenHash = this.hashRefreshToken(newRawRefreshToken);

    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + this.refreshTokenExpiryDays);

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: newTokenHash,
        userId: tokenRecord.userId,
        expiresAt: newExpiresAt,
        isRevoked: false,
      },
    });

    // Issue new access token
    const payload = {
      sub: tokenRecord.user.id,
      email: tokenRecord.user.email,
      role: tokenRecord.user.role,
      institutionId: tokenRecord.user.institutionId,
    };
    const accessToken = this.jwtService.sign(payload);

    await this.auditService.log({
      action: AuditAction.AUTH_REFRESH_SUCCESS,
      performedById: tokenRecord.userId,
      institutionId: tokenRecord.user.institutionId ?? undefined,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return {
      accessToken,
      refreshToken: newRawRefreshToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
    };
  }

  /**
   * Log out user by revoking the refresh token.
   */
  async logout(
    userId: string,
    rawRefreshToken?: string,
    meta?: { ip?: string; userAgent?: string },
  ) {
    if (rawRefreshToken) {
      const tokenHash = this.hashRefreshToken(rawRefreshToken);
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash, userId },
        data: { isRevoked: true },
      });
    } else {
      // Revoke all active refresh tokens for the user
      await this.prisma.refreshToken.updateMany({
        where: { userId, isRevoked: false },
        data: { isRevoked: true },
      });
    }

    await this.auditService.log({
      action: AuditAction.AUTH_LOGOUT,
      performedById: userId,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return { message: 'Logged out successfully' };
  }

  /**
   * Get user profile by ID without sensitive password or token hashes.
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        matricNumber: true,
        walletAddress: true,
        institutionId: true,
        institution: {
          select: {
            id: true,
            name: true,
            code: true,
            issuerAddress: true,
            isActive: true,
          },
        },
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    return user;
  }

  /**
   * Helper to hash refresh tokens deterministically using SHA-256
   */
  private hashRefreshToken(token: string): string {
    return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
  }
}
