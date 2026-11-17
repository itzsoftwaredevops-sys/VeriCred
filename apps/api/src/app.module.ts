import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CredentialsModule } from './modules/credentials/credentials.module';
import { BlockchainModule } from './modules/blockchain/blockchain.module';
import { VerificationModule } from './modules/verification/verification.module';
import { InstitutionsModule } from './modules/institutions/institutions.module';
import { IssuersModule } from './modules/issuers/issuers.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { CoursesModule } from './modules/courses/courses.module';
import { RecipientsModule } from './modules/recipients/recipients.module';
import { BillingModule } from './modules/billing/billing.module';
import { HealthModule } from './modules/health/health.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { validateEnvironment } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    HealthModule,
    PrismaModule,
    AuditModule,
    AuthModule,
    UsersModule,
    InstitutionsModule,
    IssuersModule,
    TemplatesModule,
    CoursesModule,
    RecipientsModule,
    BillingModule,
    CredentialsModule,
    BlockchainModule,
    VerificationModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
