import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InstitutionsService } from './institutions.service';

@ApiTags('Institutions')
@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  @Get()
  @ApiOperation({ summary: 'List all accredited academic institutions in the VeriCred network' })
  @ApiResponse({ status: 200, description: 'List of institutions returned' })
  async findAll() {
    return this.institutionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get accredited academic institution details by ID' })
  @ApiResponse({ status: 200, description: 'Institution details returned' })
  @ApiResponse({ status: 404, description: 'Institution not found' })
  async findOne(@Param('id') id: string) {
    return this.institutionsService.findById(id);
  }
}
