import 'reflect-metadata';
import { HealthController } from '../src/modules/health/health.controller';
import { HttpStatus } from '@nestjs/common';

describe('HealthController (Liveness & Readiness Probes)', () => {
  let controller: HealthController;
  let mockPrismaService: any;
  let mockBlockchainService: any;

  beforeEach(() => {
    mockPrismaService = {
      $queryRaw: jest.fn(),
    };
    mockBlockchainService = {
      getNetworkInfo: jest.fn().mockResolvedValue({
        chainId: 11155111,
        name: 'Ethereum Sepolia',
        contractAddress: '0x1234567890123456789012345678901234567890',
        relayerAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
        isReady: true,
      }),
      getRelayerBalance: jest.fn().mockResolvedValue({
        balanceEth: '0.15',
        isLow: false,
      }),
    };
    controller = new HealthController(mockPrismaService, mockBlockchainService);
  });

  describe('GET /api/v1/health (Liveness)', () => {
    it('should return HTTP 200 payload indicating service is alive', () => {
      const res = controller.getLiveness();
      expect(res.status).toBe('ok');
      expect(res.service).toBe('vericred-api');
      expect(typeof res.timestamp).toBe('string');
      expect(typeof res.uptimeSeconds).toBe('number');
      // Ensure zero credentials or environment secrets are exposed
      expect((res as any).env).toBeUndefined();
      expect((res as any).databaseUrl).toBeUndefined();
      expect((res as any).jwtSecret).toBeUndefined();
    });
  });

  describe('GET /api/v1/health/ready (Readiness)', () => {
    it('should return 200 OK when database dependency is operational', async () => {
      mockPrismaService.$queryRaw.mockResolvedValueOnce([{ 1: 1 }]);

      const mockRes: any = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      };

      await controller.getReadiness(mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'ok',
          service: 'vericred-api',
          dependencies: expect.objectContaining({
            database: 'connected',
            blockchain: expect.objectContaining({
              isReady: true,
              network: 'Ethereum Sepolia',
            }),
          }),
        })
      );
    });

    it('should return 503 SERVICE UNAVAILABLE when database dependency fails', async () => {
      mockPrismaService.$queryRaw.mockRejectedValueOnce(new Error('Connection refused'));

      const mockRes: any = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      };

      await controller.getReadiness(mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'degraded',
          service: 'vericred-api',
          dependencies: expect.objectContaining({
            database: 'disconnected',
          }),
        })
      );
      // Ensure error stack trace is not exposed
      const jsonCallArg = mockRes.json.mock.calls[0][0];
      expect(jsonCallArg.error).toBeUndefined();
      expect(jsonCallArg.stack).toBeUndefined();
    });
  });
});
