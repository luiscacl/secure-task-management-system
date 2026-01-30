import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogEntity } from './entities/audit-log.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AuditService {
  private readonly filePath = path.join(process.cwd(), 'apps', 'api', 'audit.log');
  constructor(@InjectRepository(AuditLogEntity) private readonly repo: Repository<AuditLogEntity>) {}

  async log(userId:string|null, action:string, resource:string, resourceId:string|null, decision:'ALLOW'|'DENY', reason:string){
    const entry = this.repo.create({ at:new Date().toISOString(), userId, action, resource, resourceId, decision, reason });
    await this.repo.save(entry);
    const line = `[${entry.at}] user=${userId ?? 'anonymous'} ${decision} ${action} ${resource}${resourceId?':'+resourceId:''} reason="${reason}"`;
    console.log(line);
    fs.appendFileSync(this.filePath, line + '\n', { encoding:'utf-8' });
  }

  list(){ return this.repo.find({ order:{ at:'DESC' } as any, take:200 }); }
}
