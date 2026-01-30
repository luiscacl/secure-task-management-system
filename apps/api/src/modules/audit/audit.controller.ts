import { Controller, Get, UseGuards } from '@nestjs/common';
import { Permission } from '@lcc/auth';
import { RequirePermissions } from '../auth/permissions.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { AuditService } from './audit.service';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditController {
  constructor(private readonly audit: AuditService) {}
  @Get()
  @RequirePermissions(Permission.AuditRead)
  list(){ return this.audit.list(); }
}
