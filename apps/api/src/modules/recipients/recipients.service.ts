import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateRecipientDto } from './dto/create-recipient.dto';
import { ValidateCsvDto } from './dto/validate-csv.dto';
import { StageBatchDto } from './dto/stage-batch.dto';
import {
  CsvValidationSummary,
  CsvValidationRowError,
} from '@vericred/shared-types';
import { AuditAction } from '@prisma/client';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class RecipientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Helper: Email regex validation
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim().toLowerCase());
  }

  /**
   * Add a single recipient
   */
  async create(
    issuerProfileId: string,
    userId: string,
    dto: CreateRecipientDto,
    meta?: RequestMeta,
  ) {
    const existing = await this.prisma.recipient.findUnique({
      where: {
        issuerProfileId_email: {
          issuerProfileId,
          email: dto.email.trim().toLowerCase(),
        },
      },
    });

    if (existing) {
      throw new ConflictException(
        `Recipient with email '${dto.email}' already exists in your registry`,
      );
    }

    const recipient = await this.prisma.recipient.create({
      data: {
        issuerProfileId,
        fullName: dto.fullName.trim(),
        email: dto.email.trim().toLowerCase(),
        phone: dto.phone?.trim(),
        externalId: dto.externalId?.trim(),
        metadata: dto.metadata || {},
      },
    });

    await this.auditService.log({
      action: AuditAction.RECIPIENT_CREATED,
      performedById: userId,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        recipientId: recipient.id,
        email: recipient.email,
        fullName: recipient.fullName,
      },
    });

    return recipient;
  }

  /**
   * List all recipients for this issuer with pagination and search
   */
  async findAll(
    issuerProfileId: string,
    params?: { search?: string; limit?: number; offset?: number },
  ) {
    const { search, limit = 50, offset = 0 } = params || {};

    const where: any = { issuerProfileId };

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { externalId: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.recipient.count({ where }),
      this.prisma.recipient.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { total, limit, offset, data };
  }

  /**
   * Find a specific recipient by ID
   */
  async findById(id: string, issuerProfileId?: string) {
    const recipient = await this.prisma.recipient.findUnique({
      where: { id },
    });

    if (!recipient) {
      throw new NotFoundException(`Recipient with ID '${id}' not found`);
    }

    if (issuerProfileId && recipient.issuerProfileId !== issuerProfileId) {
      throw new ForbiddenException('Access denied to this recipient record');
    }

    return recipient;
  }

  /**
   * Update recipient details
   */
  async update(
    id: string,
    issuerProfileId: string,
    userId: string,
    dto: Partial<CreateRecipientDto>,
    meta?: RequestMeta,
  ) {
    const existing = await this.findById(id, issuerProfileId);

    const updated = await this.prisma.recipient.update({
      where: { id },
      data: {
        fullName: dto.fullName !== undefined ? dto.fullName.trim() : existing.fullName,
        phone: dto.phone !== undefined ? dto.phone.trim() : existing.phone,
        externalId: dto.externalId !== undefined ? dto.externalId.trim() : existing.externalId,
        metadata: dto.metadata !== undefined ? dto.metadata : existing.metadata,
      },
    });

    await this.auditService.log({
      action: AuditAction.RECIPIENT_UPDATED,
      performedById: userId,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        recipientId: id,
        changes: dto,
      },
    });

    return updated;
  }

  /**
   * Parse CSV lines safely handling quotes and escaped commas
   */
  private parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result.map((col) => col.replace(/^"(.*)"$/, '$1').trim());
  }

  /**
   * Validate raw CSV content and report row-level errors
   */
  async validateCsv(
    issuerProfileId: string,
    dto: ValidateCsvDto,
  ): Promise<CsvValidationSummary> {
    const content = dto.csvContent.trim();
    if (!content) {
      throw new BadRequestException('Uploaded CSV content is empty');
    }

    const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      throw new BadRequestException('CSV must contain a header row and at least one data row');
    }

    const rawHeaders = this.parseCsvLine(lines[0]);
    const lowerHeaders = rawHeaders.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

    // Intelligent column auto-matching or manual mapping
    const mapping = dto.fieldMapping || {};

    let nameColIndex = rawHeaders.findIndex(
      (h) => mapping[h] === 'fullName' || /^(fullname|name|studentname|recipientname|recipient)$/i.test(h.replace(/[^a-z]/gi, '')),
    );
    let emailColIndex = rawHeaders.findIndex(
      (h) => mapping[h] === 'email' || /^(email|emailaddress|studentemail|mail)$/i.test(h.replace(/[^a-z]/gi, '')),
    );
    let externalIdColIndex = rawHeaders.findIndex(
      (h) => mapping[h] === 'externalId' || /^(matric|matricno|matricnumber|studentid|id|externalid|regno)$/i.test(h.replace(/[^a-z]/gi, '')),
    );
    let phoneColIndex = rawHeaders.findIndex(
      (h) => mapping[h] === 'phone' || /^(phone|phonenumber|mobile|telephone)$/i.test(h.replace(/[^a-z]/gi, '')),
    );

    if (nameColIndex === -1 || emailColIndex === -1) {
      throw new BadRequestException(
        `Unable to identify required 'fullName' and 'email' columns. Identified headers: [${rawHeaders.join(', ')}]. Please provide explicit fieldMapping.`,
      );
    }

    const existingRecipients = await this.prisma.recipient.findMany({
      where: { issuerProfileId },
      select: { email: true },
    });
    const dbEmailSet = new Set(existingRecipients.map((r) => r.email.toLowerCase()));

    const seenEmailsInCsv = new Set<string>();
    const validRows: Array<{
      fullName: string;
      email: string;
      phone?: string;
      externalId?: string;
      metadata?: Record<string, any>;
    }> = [];
    const errors: CsvValidationRowError[] = [];

    let duplicateCount = 0;

    for (let i = 1; i < lines.length; i++) {
      const rowNumber = i + 1; // 1-indexed for human readability
      const cols = this.parseCsvLine(lines[i]);

      if (cols.length === 0 || cols.every((c) => c.length === 0)) {
        continue; // skip blank line
      }

      const rawData: Record<string, string> = {};
      rawHeaders.forEach((h, idx) => {
        rawData[h] = cols[idx] || '';
      });

      const fullName = (cols[nameColIndex] || '').trim();
      const email = (cols[emailColIndex] || '').trim().toLowerCase();
      const externalId = externalIdColIndex !== -1 ? (cols[externalIdColIndex] || '').trim() : undefined;
      const phone = phoneColIndex !== -1 ? (cols[phoneColIndex] || '').trim() : undefined;

      // Extract metadata from any unmapped columns
      const metadata: Record<string, any> = {};
      rawHeaders.forEach((h, idx) => {
        if (
          idx !== nameColIndex &&
          idx !== emailColIndex &&
          idx !== externalIdColIndex &&
          idx !== phoneColIndex
        ) {
          if (cols[idx]) metadata[h] = cols[idx];
        }
      });

      // 1. Required Full Name Validation
      if (!fullName || fullName.length < 2) {
        errors.push({
          rowNumber,
          field: 'fullName',
          value: fullName,
          reason: 'Full name is required and must be at least 2 characters',
          rawData,
        });
        continue;
      }

      // 2. Required Email Format Validation
      if (!email || !this.isValidEmail(email)) {
        errors.push({
          rowNumber,
          field: 'email',
          value: email,
          reason: 'Invalid or missing email address format',
          rawData,
        });
        continue;
      }

      // 3. Duplicate In CSV Check
      if (seenEmailsInCsv.has(email)) {
        duplicateCount++;
        errors.push({
          rowNumber,
          field: 'email',
          value: email,
          reason: `Duplicate email '${email}' detected within this CSV file`,
          rawData,
        });
        continue;
      }
      seenEmailsInCsv.add(email);

      // 4. Duplicate In Database Check
      if (dbEmailSet.has(email)) {
        duplicateCount++;
        errors.push({
          rowNumber,
          field: 'email',
          value: email,
          reason: `Recipient with email '${email}' already exists in your registry`,
          rawData,
        });
        continue;
      }

      validRows.push({
        fullName,
        email,
        phone,
        externalId,
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      });
    }

    return {
      totalRows: lines.length - 1,
      validRows: validRows.length,
      invalidRows: errors.length,
      duplicateRows: duplicateCount,
      validPreview: validRows.slice(0, 10),
      errors,
    };
  }

  /**
   * Stage a validated batch of recipients for official issuance
   */
  async stageBatch(
    issuerProfileId: string,
    userId: string,
    dto: StageBatchDto,
    meta?: RequestMeta,
  ) {
    if (!dto.recipients || dto.recipients.length === 0) {
      throw new BadRequestException('Recipient batch cannot be empty');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Save or update recipients in the database
      for (const r of dto.recipients) {
        await tx.recipient.upsert({
          where: {
            issuerProfileId_email: {
              issuerProfileId,
              email: r.email.trim().toLowerCase(),
            },
          },
          update: {
            fullName: r.fullName.trim(),
            phone: r.phone?.trim(),
            externalId: r.externalId?.trim(),
            metadata: r.metadata || {},
          },
          create: {
            issuerProfileId,
            fullName: r.fullName.trim(),
            email: r.email.trim().toLowerCase(),
            phone: r.phone?.trim(),
            externalId: r.externalId?.trim(),
            metadata: r.metadata || {},
          },
        });
      }

      // 2. Create the RecipientBatch record
      const batch = await tx.recipientBatch.create({
        data: {
          issuerProfileId,
          fileName: dto.fileName,
          totalRows: dto.recipients.length,
          validRows: dto.recipients.length,
          invalidRows: 0,
          duplicateRows: 0,
          stagedData: dto.recipients as any,
          status: 'STAGED',
        },
      });

      await this.auditService.log({
        action: AuditAction.RECIPIENTS_BATCH_IMPORTED,
        performedById: userId,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          batchId: batch.id,
          fileName: batch.fileName,
          recipientsCount: dto.recipients.length,
        },
      });

      return batch;
    });
  }

  /**
   * List past import batches
   */
  async listBatches(issuerProfileId: string) {
    return this.prisma.recipientBatch.findMany({
      where: { issuerProfileId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get batch details by ID
   */
  async getBatchById(id: string, issuerProfileId?: string) {
    const batch = await this.prisma.recipientBatch.findUnique({
      where: { id },
    });

    if (!batch) {
      throw new NotFoundException(`Recipient batch '${id}' not found`);
    }

    if (issuerProfileId && batch.issuerProfileId !== issuerProfileId) {
      throw new ForbiddenException('Access denied to this recipient batch');
    }

    return batch;
  }
}
