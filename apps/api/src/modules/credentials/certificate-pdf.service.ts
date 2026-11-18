import { Injectable, Logger } from '@nestjs/common';
const PDFDocument = require('pdfkit');
import * as QRCode from 'qrcode';

export interface CertificatePdfData {
  credentialNumber: string;
  recipientName: string;
  courseTitle: string;
  issuerDisplayName: string;
  issueDate: string;
  completionDate?: string;
  grade?: string;
  canonicalHash: string;
  verificationUrl: string;
  layoutConfig?: any;
}

@Injectable()
export class CertificatePdfService {
  private readonly logger = new Logger(CertificatePdfService.name);

  /**
   * Generates a high-resolution, secure, vector PDF certificate with embedded QR verification code
   */
  async generateCertificatePdf(data: CertificatePdfData): Promise<Buffer> {
    return new Promise(async (resolve, reject) => {
      try {
        // Generate QR code data URL (Buffer)
        const qrBuffer = await QRCode.toBuffer(data.verificationUrl, {
          errorCorrectionLevel: 'H',
          margin: 1,
          width: 250,
          color: {
            dark: '#00D8F6', // Neon cyan
            light: '#0B0F17', // Navy background
          },
        });

        // Landscape A4: 841.89 x 595.28 points
        const doc = new PDFDocument({
          size: 'A4',
          layout: 'landscape',
          margins: { top: 30, bottom: 30, left: 30, right: 30 },
          info: {
            Title: `${data.courseTitle} - Certificate of Completion`,
            Author: data.issuerDisplayName || 'VeriCred Cryptographic Issuance Engine',
            Subject: `Credential ${data.credentialNumber}`,
            Keywords: 'VeriCred, Ethereum Sepolia, RFC 8785, Blockchain Verification',
          },
        });

        const buffers: Buffer[] = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(buffers);
          resolve(pdfBuffer);
        });

        const width = 841.89;
        const height = 595.28;

        // 1. Background Fill (Dark Navy #0B0F17)
        doc.rect(0, 0, width, height).fill('#0B0F17');

        // 2. Decorative Outer Border (Neon Cyan Glow Accent)
        doc.lineWidth(2).strokeColor('#00D8F6');
        doc.rect(20, 20, width - 40, height - 40).stroke();

        // 3. Inner Border (Electric Purple / Slate Accent)
        doc.lineWidth(0.5).strokeColor('#8B5CF6');
        doc.rect(26, 26, width - 52, height - 52).stroke();

        // 4. Header: Issuer Brand / Organization
        doc.font('Helvetica-Bold')
          .fontSize(16)
          .fillColor('#00D8F6')
          .text(data.issuerDisplayName.toUpperCase(), 0, 60, {
            align: 'center',
            characterSpacing: 2,
          });

        doc.font('Helvetica')
          .fontSize(10)
          .fillColor('#94A3B8')
          .text('OFFICIAL VERIFIED CREDENTIAL • ANCHORED ON ETHEREUM SEPOLIA', 0, 85, {
            align: 'center',
            characterSpacing: 1.5,
          });

        // 5. Title
        doc.font('Helvetica-Bold')
          .fontSize(28)
          .fillColor('#FFFFFF')
          .text('CERTIFICATE OF COMPLETION', 0, 130, {
            align: 'center',
            characterSpacing: 2,
          });

        // 6. Presentation Line
        doc.font('Helvetica')
          .fontSize(12)
          .fillColor('#94A3B8')
          .text('This is to certify that', 0, 180, {
            align: 'center',
          });

        // 7. Recipient Name (Prominent Neon Cyan)
        doc.font('Helvetica-Bold')
          .fontSize(32)
          .fillColor('#38BDF8')
          .text(data.recipientName, 0, 210, {
            align: 'center',
          });

        // 8. Reason / Course Title
        doc.font('Helvetica')
          .fontSize(12)
          .fillColor('#94A3B8')
          .text('has successfully completed the authorized curriculum and requirements for', 0, 265, {
            align: 'center',
          });

        doc.font('Helvetica-Bold')
          .fontSize(20)
          .fillColor('#F8FAFC')
          .text(data.courseTitle, 0, 290, {
            align: 'center',
          });

        // 9. Details / Metadata Grid
        const detailsY = 350;
        doc.font('Helvetica')
          .fontSize(10)
          .fillColor('#64748B')
          .text('ISSUE DATE', 80, detailsY);

        doc.font('Helvetica-Bold')
          .fontSize(11)
          .fillColor('#E2E8F0')
          .text(data.issueDate, 80, detailsY + 15);

        if (data.grade) {
          doc.font('Helvetica')
            .fontSize(10)
            .fillColor('#64748B')
            .text('CLASSIFICATION / GRADE', 240, detailsY);

          doc.font('Helvetica-Bold')
            .fontSize(11)
            .fillColor('#E2E8F0')
            .text(data.grade, 240, detailsY + 15);
        }

        doc.font('Helvetica')
          .fontSize(10)
          .fillColor('#64748B')
          .text('CERTIFICATE NUMBER', 450, detailsY);

        doc.font('Helvetica-Bold')
          .fontSize(11)
          .fillColor('#38BDF8')
          .text(data.credentialNumber, 450, detailsY + 15);

        // 10. QR Code (Bottom Right)
        const qrSize = 100;
        const qrX = width - 150;
        const qrY = height - 150;
        doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });

        doc.font('Helvetica')
          .fontSize(7.5)
          .fillColor('#94A3B8')
          .text('Scan with any device', qrX - 10, qrY + qrSize + 5, {
            width: qrSize + 20,
            align: 'center',
          });

        // 11. Cryptographic Hash Footer (RFC 8785 SHA-256 Digest)
        const footerY = height - 55;
        doc.font('Helvetica')
          .fontSize(8)
          .fillColor('#64748B')
          .text(`CANONICAL DIGEST (RFC 8785 SHA-256): ${data.canonicalHash}`, 50, footerY);

        doc.font('Helvetica')
          .fontSize(7.5)
          .fillColor('#00D8F6')
          .text(`VERIFY INDEPENDENTLY AT: ${data.verificationUrl}`, 50, footerY + 14);

        // Finalize document
        doc.end();
      } catch (err) {
        this.logger.error('Failed to generate certificate PDF', err);
        reject(err);
      }
    });
  }
}
