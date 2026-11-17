import { RecipientsService } from '../src/modules/recipients/recipients.service';
import { AuditAction } from '@prisma/client';
import { BadRequestException, ConflictException } from '@nestjs/common';

describe('RecipientsService (Unit Tests)', () => {
  let service: RecipientsService;
  let mockPrisma: any;
  let mockAudit: any;

  beforeEach(() => {
    mockPrisma = {
      recipient: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        upsert: jest.fn(),
      },
      recipientBatch: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
      },
      $transaction: jest.fn((cb) => cb(mockPrisma)),
    };

    mockAudit = {
      log: jest.fn().mockResolvedValue(null),
    };

    service = new RecipientsService(mockPrisma as any, mockAudit as any);
  });

  describe('create', () => {
    it('should create an individual recipient', async () => {
      mockPrisma.recipient.findUnique.mockResolvedValue(null);
      mockPrisma.recipient.create.mockResolvedValue({
        id: 'rec-1',
        fullName: 'Alexander Adeleke',
        email: 'alex@example.com',
        phone: '+2348012345678',
        externalId: 'STU-001',
      });

      const result = await service.create('prof-1', 'user-1', {
        fullName: 'Alexander Adeleke',
        email: 'alex@example.com',
        phone: '+2348012345678',
        externalId: 'STU-001',
      });

      expect(result.id).toBe('rec-1');
      expect(result.email).toBe('alex@example.com');
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.RECIPIENT_CREATED,
        }),
      );
    });

    it('should throw ConflictException if recipient email already exists', async () => {
      mockPrisma.recipient.findUnique.mockResolvedValue({ id: 'existing-id' });

      await expect(
        service.create('prof-1', 'user-1', {
          fullName: 'Alexander Adeleke',
          email: 'alex@example.com',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('validateCsv', () => {
    it('should parse valid CSV and report 0 errors', async () => {
      mockPrisma.recipient.findMany.mockResolvedValue([]);

      const csv = `fullName,email,externalId\nAlice Johnson,alice@example.com,STU-101\nBob Smith,bob@example.com,STU-102`;

      const result = await service.validateCsv('prof-1', { csvContent: csv });

      expect(result.totalRows).toBe(2);
      expect(result.validRows).toBe(2);
      expect(result.invalidRows).toBe(0);
      expect(result.duplicateRows).toBe(0);
      expect(result.validPreview.length).toBe(2);
      expect(result.errors.length).toBe(0);
    });

    it('should catch invalid emails and missing names with row-level error reporting', async () => {
      mockPrisma.recipient.findMany.mockResolvedValue([]);

      const csv = `fullName,email,externalId\nA,invalid-email,STU-101\nValid Person,valid@example.com,STU-102`;

      const result = await service.validateCsv('prof-1', { csvContent: csv });

      expect(result.totalRows).toBe(2);
      expect(result.validRows).toBe(1);
      expect(result.invalidRows).toBe(1);
      expect(result.errors[0].rowNumber).toBe(2);
      expect(result.errors[0].field).toBe('fullName');
    });

    it('should detect duplicate emails within the CSV file', async () => {
      mockPrisma.recipient.findMany.mockResolvedValue([]);

      const csv = `fullName,email\nUser One,same@example.com\nUser Two,same@example.com`;

      const result = await service.validateCsv('prof-1', { csvContent: csv });

      expect(result.validRows).toBe(1);
      expect(result.invalidRows).toBe(1);
      expect(result.duplicateRows).toBe(1);
      expect(result.errors[0].reason).toContain('Duplicate email');
    });

    it('should detect existing emails in database', async () => {
      mockPrisma.recipient.findMany.mockResolvedValue([{ email: 'exists@example.com' }]);

      const csv = `fullName,email\nAlready In DB,exists@example.com`;

      const result = await service.validateCsv('prof-1', { csvContent: csv });

      expect(result.validRows).toBe(0);
      expect(result.invalidRows).toBe(1);
      expect(result.errors[0].reason).toContain('already exists in your registry');
    });
  });

  describe('stageBatch', () => {
    it('should stage batch of validated recipients', async () => {
      mockPrisma.recipientBatch.create.mockResolvedValue({
        id: 'batch-1',
        fileName: 'students.csv',
        totalRows: 2,
        validRows: 2,
        status: 'STAGED',
      });

      const recipients = [
        { fullName: 'Alice Johnson', email: 'alice@example.com' },
        { fullName: 'Bob Smith', email: 'bob@example.com' },
      ];

      const result = await service.stageBatch('prof-1', 'user-1', {
        fileName: 'students.csv',
        recipients,
      });

      expect(result.id).toBe('batch-1');
      expect(result.status).toBe('STAGED');
      expect(mockPrisma.recipient.upsert).toHaveBeenCalledTimes(2);
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.RECIPIENTS_BATCH_IMPORTED,
        }),
      );
    });
  });
});
