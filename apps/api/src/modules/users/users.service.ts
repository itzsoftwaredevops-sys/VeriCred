import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByInstitution(institutionId: string, roleFilter?: Role) {
    const where: any = { institutionId };
    if (roleFilter) {
      where.role = roleFilter;
    }

    return this.prisma.user.findMany({
      where,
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
          },
        },
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(roleFilter?: Role) {
    const where: any = {};
    if (roleFilter) {
      where.role = roleFilter;
    }

    return this.prisma.user.findMany({
      where,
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
          },
        },
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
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

    if (!user) {
      throw new NotFoundException(`User with ID '${id}' not found`);
    }

    return user;
  }
}
