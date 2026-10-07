import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CredentialsModule } from './modules/credentials/credentials.module';
import { BlockchainModule } from './modules/blockchain/blockchain.module';
import { VerificationModule } from './modules/verification/verification.module';
import { validateEnvironment } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    PrismaModule,
    AuditModule,
    AuthModule,
    UsersModule,
    CredentialsModule,
    BlockchainModule,
    VerificationModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
