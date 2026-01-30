import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationEntity } from './entities/organization.entity';
import { OrgService } from './org.service';

@Module({ imports:[TypeOrmModule.forFeature([OrganizationEntity])], providers:[OrgService], exports:[OrgService] })
export class OrgModule {}
