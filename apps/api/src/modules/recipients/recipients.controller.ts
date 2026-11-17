import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { RecipientsService } from './recipients.service';
import { IssuersService } from '../issuers/issuers.service';
import { CreateRecipientDto } from './dto/create-recipient.dto';
import { ValidateCsvDto } from './dto/validate-csv.dto';
import { StageBatchDto } from './dto/stage-batch.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Recipient Management & CSV Ingestion')
@Controller('recipients')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class RecipientsController {
  constructor(
    private readonly recipientsService: RecipientsService,
    private readonly issuersService: IssuersService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Register a single individual recipient' })
  @ApiResponse({ status: 201, description: 'Recipient added successfully' })
  async createRecipient(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateRecipientDto,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile required');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.recipientsService.create(profile.id, user.id, dto, meta);
  }

  @Get()
  @ApiOperation({ summary: 'List all registered recipients with search and pagination' })
  @ApiResponse({ status: 200, description: 'Recipients list returned' })
  async listRecipients(
    @CurrentUser() user: AuthenticatedUser,
    @Query('search') search?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) return { total: 0, limit: 50, offset: 0, data: [] };
    return this.recipientsService.findAll(profile.id, {
      search,
      limit: limit ? Number(limit) : 50,
      offset: offset ? Number(offset) : 0,
    });
  }

  @Get('batches')
  @ApiOperation({ summary: 'List all CSV import batches for this issuer' })
  @ApiResponse({ status: 200, description: 'Batches list returned' })
  async listBatches(@CurrentUser() user: AuthenticatedUser) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) return [];
    return this.recipientsService.listBatches(profile.id);
  }

  @Get('batches/:id')
  @ApiOperation({ summary: 'Get details and validation results for an import batch' })
  @ApiResponse({ status: 200, description: 'Batch details returned' })
  async getBatch(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    return this.recipientsService.getBatchById(id, profile?.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get recipient details by ID' })
  @ApiResponse({ status: 200, description: 'Recipient details returned' })
  async getRecipient(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    return this.recipientsService.findById(id, profile?.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update recipient details' })
  @ApiResponse({ status: 200, description: 'Recipient updated' })
  async updateRecipient(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: Partial<CreateRecipientDto>,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile required');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.recipientsService.update(id, profile.id, user.id, dto, meta);
  }

  @Post('validate-csv')
  @ApiOperation({ summary: 'Parse, map, and validate raw CSV rows with row-level error reporting' })
  @ApiResponse({ status: 200, description: 'Validation results and preview returned' })
  async validateCsv(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ValidateCsvDto,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile required');
    return this.recipientsService.validateCsv(profile.id, dto);
  }

  @Post('stage-batch')
  @ApiOperation({ summary: 'Stage a validated list of recipients for bulk issuance' })
  @ApiResponse({ status: 201, description: 'Batch staged successfully' })
  async stageBatch(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: StageBatchDto,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile required');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.recipientsService.stageBatch(profile.id, user.id, dto, meta);
  }
}
