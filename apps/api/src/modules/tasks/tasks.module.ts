import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskEntity } from './entities/task.entity';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { OrgModule } from '../org/org.module';
import { AuditModule } from '../audit/audit.module';
import { PermissionsGuard } from '../auth/permissions.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  imports: [TypeOrmModule.forFeature([TaskEntity]), OrgModule, AuditModule],
  providers: [TasksService, PermissionsGuard, JwtAuthGuard],
  controllers: [TasksController],
})
export class TasksModule {}
