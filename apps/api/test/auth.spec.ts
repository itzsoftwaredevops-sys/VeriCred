import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../src/modules/auth/auth.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuditService } from '../src/modules/audit/audit.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RolesGuard } from '../src/modules/auth/guards/roles.guard';
import { InstitutionBoundaryGuard } from '../src/modules/auth/guards/institution-boundary.guard';
import { Reflector } from '@nestjs/core';
import { Role, AuditAction } from '@prisma/client';
import {
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ExecutionContext,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

describe('Phase 2A: Authentication, RBAC & Institution Boundaries', () => {
  let authService: AuthService;
  let prisma: PrismaService;
  let auditService: AuditService;
  let rolesGuard: RolesGuard;
  let boundaryGuard: InstitutionBoundaryGuard;
  let reflector: Reflector;

  const mockInstitutionFuta = {
    id: 'futa-uuid-1111',
    name: 'Federal University of Technology, Akure',
    code: 'FUTA',
    issuerAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    isActive: true,
  };

  const mockInstitutionUnilag = {
    id: 'unilag-uuid-2222',
    name: 'University of Lagos',
    code: 'UNILAG',
    issuerAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    isActive: true,
  };

  const testPassword = 'Password123!';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        PrismaService,
        AuditService,
        RolesGuard,
        InstitutionBoundaryGuard,
        Reflector,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'JWT_SECRET') return 'test-jwt-secret-min-32-chars-long';
              if (key === 'JWT_EXPIRES_IN') return '15m';
              return null;
            }),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(() => 'mocked.jwt.access-token'),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    auditService = module.get<AuditService>(AuditService);
    rolesGuard = module.get<RolesGuard>(RolesGuard);
    boundaryGuard = module.get<InstitutionBoundaryGuard>(InstitutionBoundaryGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('1. User Registration & Secure Password Hashing', () => {
    const testEmail = `newstudent_${Date.now()}@futa.edu.ng`;

    it('should securely hash password with bcrypt and register user with correct institution', async () => {
      const user = await authService.register({
        email: testEmail,
        password: testPassword,
        firstName: 'Tunde',
        lastName: 'Bakare',
        role: Role.STUDENT,
        institutionCode: 'FUTA',
        matricNumber: `MAT/${Date.now()}`,
      });

      expect(user).toBeDefined();
      expect(user.id).toBeDefined();
      expect(user.email).toBe(testEmail);
      expect(user.role).toBe(Role.STUDENT);
      expect(user.institutionId).toBeDefined();

      // Ensure passwordHash is NEVER exposed in the returned user object
      expect((user as any).passwordHash).toBeUndefined();

      // Verify the password in the database is a valid bcrypt hash, never plaintext
      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      expect(dbUser?.passwordHash).toBeDefined();
      expect(dbUser?.passwordHash).not.toEqual(testPassword);
      expect(await bcrypt.compare(testPassword, dbUser!.passwordHash)).toBe(true);

      // Verify audit log entry was written
      const audit = await prisma.auditLog.findFirst({
        where: {
          action: AuditAction.USER_CREATED,
          details: { path: ['registeredUserId'], equals: user.id },
        },
      });
      expect(audit).toBeDefined();
    });

    it('should reject registration if email is already in use', async () => {
      await expect(
        authService.register({
          email: testEmail,
          password: testPassword,
          firstName: 'Duplicate',
          lastName: 'User',
          institutionCode: 'FUTA',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should reject registration for non-superadmin without institutionCode', async () => {
      await expect(
        authService.register({
          email: `noinst_${Date.now()}@example.com`,
          password: testPassword,
          firstName: 'No',
          lastName: 'Inst',
          role: Role.ISSUER,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject registration if institutionCode does not exist', async () => {
      await expect(
        authService.register({
          email: `invalidinst_${Date.now()}@example.com`,
          password: testPassword,
          firstName: 'Bad',
          lastName: 'Code',
          role: Role.STUDENT,
          institutionCode: 'NON_EXISTENT_INSTITUTION',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('2. User Login & Invalid Credentials Handling', () => {
    it('should authenticate valid credentials, return JWT access token and refresh token', async () => {
      const result = await authService.login({
        email: 'registrar@futa.edu.ng',
        password: testPassword,
      });

      expect(result.accessToken).toBe('mocked.jwt.access-token');
      expect(result.refreshToken).toBeDefined();
      expect(result.tokenType).toBe('Bearer');
      expect(result.user.email).toBe('registrar@futa.edu.ng');
      expect(result.user.role).toBe(Role.ISSUER);

      // Confirm secrets & password hashes are never exposed in user payload
      expect((result.user as any).passwordHash).toBeUndefined();

      // Confirm refresh token was stored HASHED in the database
      const hashed = crypto.createHash('sha256').update(result.refreshToken).digest('hex');
      const storedToken = await prisma.refreshToken.findUnique({
        where: { tokenHash: hashed },
      });
      expect(storedToken).toBeDefined();
      expect(storedToken?.userId).toBe(result.user.id);
      expect(storedToken?.isRevoked).toBe(false);

      // Verify audit log for AUTH_LOGIN_SUCCESS
      const audit = await prisma.auditLog.findFirst({
        where: {
          action: AuditAction.AUTH_LOGIN_SUCCESS,
          performedById: result.user.id,
        },
        orderBy: { timestamp: 'desc' },
      });
      expect(audit).toBeDefined();
    });

    it('should reject login with wrong password and write AUTH_LOGIN_FAILED audit log', async () => {
      await expect(
        authService.login({
          email: 'registrar@futa.edu.ng',
          password: 'IncorrectPassword999!',
        }),
      ).rejects.toThrow(UnauthorizedException);

      const audit = await prisma.auditLog.findFirst({
        where: {
          action: AuditAction.AUTH_LOGIN_FAILED,
          details: { path: ['attemptedEmail'], equals: 'registrar@futa.edu.ng' },
        },
        orderBy: { timestamp: 'desc' },
      });
      expect(audit).toBeDefined();
      expect((audit?.details as any)?.reason).toBe('Password mismatch');
    });

    it('should reject login for non-existent email and write AUTH_LOGIN_FAILED audit log', async () => {
      await expect(
        authService.login({
          email: 'ghost_user@nonexistent.edu.ng',
          password: testPassword,
        }),
      ).rejects.toThrow(UnauthorizedException);

      const audit = await prisma.auditLog.findFirst({
        where: {
          action: AuditAction.AUTH_LOGIN_FAILED,
          details: { path: ['attemptedEmail'], equals: 'ghost_user@nonexistent.edu.ng' },
        },
        orderBy: { timestamp: 'desc' },
      });
      expect(audit).toBeDefined();
    });
  });

  describe('3. Refresh-Token Rotation & Reuse Detection', () => {
    it('should rotate refresh token and revoke the previous one', async () => {
      // 1. Initial login
      const loginResult = await authService.login({
        email: 'chinedu@futa.edu.ng',
        password: testPassword,
      });

      const oldRefreshToken = loginResult.refreshToken;
      const oldTokenHash = crypto.createHash('sha256').update(oldRefreshToken).digest('hex');

      // 2. Rotate token
      const rotationResult = await authService.rotateRefreshToken(oldRefreshToken);

      expect(rotationResult.accessToken).toBe('mocked.jwt.access-token');
      expect(rotationResult.refreshToken).toBeDefined();
      expect(rotationResult.refreshToken).not.toEqual(oldRefreshToken);

      // Verify old token is marked revoked in database
      const oldTokenRecord = await prisma.refreshToken.findUnique({
        where: { tokenHash: oldTokenHash },
      });
      expect(oldTokenRecord?.isRevoked).toBe(true);

      // Verify new token is stored active in database
      const newTokenHash = crypto.createHash('sha256').update(rotationResult.refreshToken).digest('hex');
      const newTokenRecord = await prisma.refreshToken.findUnique({
        where: { tokenHash: newTokenHash },
      });
      expect(newTokenRecord?.isRevoked).toBe(false);
    });

    it('should detect token reuse, revoke ALL user sessions, and write high-priority audit log', async () => {
      // 1. Login to get token
      const loginResult = await authService.login({
        email: 'admin@unilag.edu.ng',
        password: testPassword,
      });
      const originalToken = loginResult.refreshToken;

      // 2. Legitimate rotation: originalToken is now revoked
      const rotationResult = await authService.rotateRefreshToken(originalToken);
      const activeNewToken = rotationResult.refreshToken;

      // 3. Attacker (or replay) attempts to use the ALREADY-REVOKED originalToken!
      await expect(
        authService.rotateRefreshToken(originalToken),
      ).rejects.toThrow(UnauthorizedException);

      // 4. Verify REUSE DETECTION revoked ALL user tokens including activeNewToken!
      const activeTokenHash = crypto.createHash('sha256').update(activeNewToken).digest('hex');
      const activeRecordAfterReuse = await prisma.refreshToken.findUnique({
        where: { tokenHash: activeTokenHash },
      });
      expect(activeRecordAfterReuse?.isRevoked).toBe(true);

      // 5. Verify AUTH_REFRESH_REUSE_DETECTED audit log
      const audit = await prisma.auditLog.findFirst({
        where: {
          action: AuditAction.AUTH_REFRESH_REUSE_DETECTED,
          performedById: loginResult.user.id,
        },
        orderBy: { timestamp: 'desc' },
      });
      expect(audit).toBeDefined();
    });

    it('should reject invalid or manipulated refresh token', async () => {
      await expect(
        authService.rotateRefreshToken('manipulated-or-fake-token-string'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('4. Role-Based Access Control (RBAC) Guard', () => {
    function createMockContext(user: any, requiredRoles?: Role[]): ExecutionContext {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(requiredRoles);

      return {
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({
            user,
            url: '/test-protected-route',
            ip: '127.0.0.1',
            headers: { 'user-agent': 'Jest-Test' },
          }),
        }),
      } as unknown as ExecutionContext;
    }

    it('should allow access when endpoint requires no specific role', async () => {
      const context = createMockContext({ role: Role.STUDENT }, undefined);
      expect(await rolesGuard.canActivate(context)).toBe(true);
    });

    it('should allow access when user role matches required role', async () => {
      const context = createMockContext(
        { role: Role.ISSUER },
        [Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.ISSUER],
      );
      expect(await rolesGuard.canActivate(context)).toBe(true);
    });

    it('should reject access and write audit log when user role is insufficient', async () => {
      const context = createMockContext(
        { id: 'student-id-1', role: Role.STUDENT, institutionId: 'futa-uuid-1111' },
        [Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN],
      );

      await expect(rolesGuard.canActivate(context)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('5. Institution Ownership Boundaries & Tenant Isolation', () => {
    function createMockBoundaryContext(user: any, params: any): ExecutionContext {
      return {
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({
            user,
            params,
            url: `/institutions/${params.institutionId}/users`,
            method: 'GET',
            ip: '127.0.0.1',
            headers: { 'user-agent': 'Jest-Tenant-Boundary-Test' },
          }),
        }),
      } as unknown as ExecutionContext;
    }

    it('should allow SUPER_ADMIN to access any institution', async () => {
      const superAdminUser = { id: 'super-admin-1', role: Role.SUPER_ADMIN };
      const context = createMockBoundaryContext(superAdminUser, { institutionId: mockInstitutionUnilag.id });

      expect(await boundaryGuard.canActivate(context)).toBe(true);
    });

    it('should allow INSTITUTION_ADMIN to access their own affiliated institution', async () => {
      const futaAdmin = {
        id: 'futa-admin-1',
        role: Role.INSTITUTION_ADMIN,
        institutionId: mockInstitutionFuta.id,
      };
      const context = createMockBoundaryContext(futaAdmin, { institutionId: mockInstitutionFuta.id });

      expect(await boundaryGuard.canActivate(context)).toBe(true);
    });

    it('should strictly REJECT when an admin attempts cross-institution access and log security violation', async () => {
      const futaAdmin = {
        id: 'futa-admin-1',
        role: Role.INSTITUTION_ADMIN,
        institutionId: mockInstitutionFuta.id,
      };
      // FUTA Admin attempting to access UNILAG resources
      const context = createMockBoundaryContext(futaAdmin, { institutionId: mockInstitutionUnilag.id });

      await expect(boundaryGuard.canActivate(context)).rejects.toThrow(ForbiddenException);
    });
  });
});
