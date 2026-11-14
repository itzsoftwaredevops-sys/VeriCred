import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { BlockchainService } from '../blockchain/blockchain.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly blockchainService: BlockchainService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Liveness probe (returns 200 if API process is running)' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  getLiveness() {
    return {
      status: 'ok',
      service: 'vericred-api',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe (verifies database and blockchain connectivity)' })
  @ApiResponse({ status: 200, description: 'Dependencies are operational' })
  @ApiResponse({ status: 503, description: 'One or more dependencies are degraded/unreachable' })
  async getReadiness(@Res() res: Response) {
    let dbStatus = 'disconnected';
    let isDbHealthy = false;

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      dbStatus = 'connected';
      isDbHealthy = true;
    } catch {
      dbStatus = 'disconnected';
      isDbHealthy = false;
    }

    const networkInfo = await this.blockchainService.getNetworkInfo();
    const relayerBalance = await this.blockchainService.getRelayerBalance();

    const isHealthy = isDbHealthy;

    const payload = {
      status: isHealthy ? 'ok' : 'degraded',
      service: 'vericred-api',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: dbStatus,
        blockchain: {
          isReady: networkInfo.isReady,
          network: networkInfo.name,
          chainId: networkInfo.chainId,
          contractConfigured: !!networkInfo.contractAddress,
          relayerAddress: networkInfo.relayerAddress || null,
          relayerBalanceEth: relayerBalance.balanceEth,
          relayerGasLow: relayerBalance.isLow,
        },
      },
    };

    if (isHealthy) {
      return res.status(HttpStatus.OK).json(payload);
    } else {
      return res.status(HttpStatus.SERVICE_UNAVAILABLE).json(payload);
    }
  }
}
