import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { InitializeOrderDto } from './dto/initialize-order.dto';
import { CreatePlanDto } from './dto/create-plan.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('billing')
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Helper to resolve active issuer profile ID for the current authenticated user
   */
  private async getIssuerProfileIdForUser(user: any): Promise<string> {
    if (user.role === Role.INSTITUTION_ADMIN || user.role === Role.ISSUER) {
      if (!user.institutionId) {
        throw new BadRequestException('User does not belong to any institution');
      }
      const profile = await this.prisma.issuerProfile.findUnique({
        where: { institutionId: user.institutionId },
      });
      if (!profile) {
        throw new BadRequestException('Issuer profile not initialized for this institution');
      }
      return profile.id;
    }

    const indProfile = await this.prisma.issuerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!indProfile) {
      throw new BadRequestException('Individual issuer profile not initialized');
    }
    return indProfile.id;
  }

  /**
   * Public / Authenticated: Get active commercial pricing plans
   */
  @Get('plans')
  async getPricingPlans() {
    return this.billingService.getPricingPlans();
  }

  /**
   * Admin only: Create a commercial plan
   */
  @Post('plans')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  async createPricingPlan(@Body() dto: CreatePlanDto) {
    return this.billingService.createPricingPlan(dto);
  }

  /**
   * Get credit account balance and recent ledger for current issuer
   */
  @Get('credits')
  @UseGuards(JwtAuthGuard)
  async getCreditAccount(@Req() req: any) {
    const issuerProfileId = await this.getIssuerProfileIdForUser(req.user);
    return this.billingService.getCreditAccount(issuerProfileId);
  }

  /**
   * Initialize a commercial issuance order (Paystack)
   */
  @Post('orders/initialize')
  @UseGuards(JwtAuthGuard)
  async initializeOrder(@Req() req: any, @Body() dto: InitializeOrderDto) {
    const issuerProfileId = await this.getIssuerProfileIdForUser(req.user);
    return this.billingService.initializeOrder(issuerProfileId, req.user.email, dto);
  }

  /**
   * Verify an order payment by reference
   */
  @Get('orders/verify/:reference')
  @UseGuards(JwtAuthGuard)
  async verifyOrder(@Param('reference') reference: string) {
    return this.billingService.verifyOrderPayment(reference);
  }

  /**
   * Get issuer order history
   */
  @Get('orders')
  @UseGuards(JwtAuthGuard)
  async getOrderHistory(@Req() req: any) {
    const issuerProfileId = await this.getIssuerProfileIdForUser(req.user);
    return this.billingService.getOrderHistory(issuerProfileId);
  }

  /**
   * Paystack webhook endpoint (public, HMAC signature verified)
   */
  @Post('paystack/webhook')
  @HttpCode(HttpStatus.OK)
  async paystackWebhook(
    @Headers('x-paystack-signature') signature: string,
    @Body() payload: any,
  ) {
    const rawBody = JSON.stringify(payload);
    return this.billingService.handlePaystackWebhook(signature, rawBody, payload);
  }
}
