import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationEntity } from './entities/organization.entity';
import { Role } from '@lcc/data';

@Injectable()
export class OrgService {
  constructor(@InjectRepository(OrganizationEntity) private readonly orgs: Repository<OrganizationEntity>) {}

  async accessibleOrgIds(user:{organizationId:string; role:Role}): Promise<string[]> {
    const base=user.organizationId;
    if (user.role===Role.Viewer) return [base];
    const children = await this.orgs.find({ where: { parentId: base } });
    return [base, ...children.map(c=>c.id)];
  }
}
