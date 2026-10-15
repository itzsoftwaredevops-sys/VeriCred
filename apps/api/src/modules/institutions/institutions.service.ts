import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class InstitutionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.institution.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        issuerAddress: true,
        website: true,
        logoUrl: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            credentials: true,
            users: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    const institution = await this.prisma.institution.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        code: true,
        issuerAddress: true,
        website: true,
        logoUrl: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            credentials: true,
            users: true,
          },
        },
      },
    });

    if (!institution) {
      throw new NotFoundException(`Institution with ID '${id}' not found`);
    }

    return institution;
  }
}
