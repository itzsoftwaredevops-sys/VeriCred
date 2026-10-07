import {
  Controller,
  Get,
  Param,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { VerificationService } from './verification.service';
import { Request } from 'express';

@ApiTags('Public Verification')
@Controller('verify')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Get(':identifier')
  @ApiOperation({
    summary: 'Publicly verify an academic credential independently across 4 cryptographic and lifecycle points',
  })
  @ApiResponse({
    status: 200,
    description: 'Structured 4-point verification verdict returned',
  })
  async verifyCredential(
    @Param('identifier') identifier: string,
    @Req() req: Request,
  ) {
    return this.verificationService.verify(identifier, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get(':identifier/qr')
  @ApiOperation({
    summary: 'Generate a zero-PII QR code data URL pointing to the public verification page',
  })
  @ApiResponse({
    status: 200,
    description: 'QR code PNG data URL and verification URL returned',
  })
  @ApiResponse({
    status: 404,
    description: 'Credential not found',
  })
  async getVerificationQr(@Param('identifier') identifier: string) {
    return this.verificationService.generateVerificationQr(identifier);
  }
}
