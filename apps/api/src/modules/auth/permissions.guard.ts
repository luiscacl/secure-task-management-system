import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from './permissions.decorator';
import { Permission, hasPermission } from '@lcc/auth';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly audit: AuditService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<Permission[]>(PERMISSIONS_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!required || required.length === 0) return true;

    const req = ctx.switchToHttp().getRequest();
    const user = req.user as { id: string; role: any } | undefined;
    if (!user) {
      await this.audit.log(null, 'permission_check', 'auth', null, 'DENY', 'Missing user');
      return false;
    }
    const ok = required.every((p) => hasPermission(user.role, p));
    await this.audit.log(user.id, 'permission_check', 'auth', null, ok ? 'ALLOW' : 'DENY', ok ? 'OK' : 'Missing permission');
    return ok;
  }
}
