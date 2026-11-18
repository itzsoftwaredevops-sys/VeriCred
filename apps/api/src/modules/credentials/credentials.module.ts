import { Module } from '@nestjs/common';
import { CredentialsService } from './credentials.service';
import { CredentialsController } from './credentials.controller';
import { CertificatePdfService } from './certificate-pdf.service';
import { AuthModule } from '../auth/auth.module';
import { BlockchainModule } from '../blockchain/blockchain.module';
import { VerificationModule } from '../verification/verification.module';

@Module({
  imports: [AuthModule, BlockchainModule, VerificationModule],
  controllers: [CredentialsController],
  providers: [CredentialsService, CertificatePdfService],
  exports: [CredentialsService, CertificatePdfService],
})
export class CredentialsModule {}
