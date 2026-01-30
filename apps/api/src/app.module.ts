import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './modules/auth/auth.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { AuditModule } from './modules/audit/audit.module';
import { OrganizationEntity } from './modules/org/entities/organization.entity';
import { UserEntity } from './modules/users/entities/user.entity';
import { TaskEntity } from './modules/tasks/entities/task.entity';
import { AuditLogEntity } from './modules/audit/entities/audit-log.entity';
import { SeedService } from './seed/seed.service';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env['DB_PATH'] ?? 'tmp/dev.sqlite',
      entities: [OrganizationEntity, UserEntity, TaskEntity, AuditLogEntity],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([OrganizationEntity, UserEntity, TaskEntity, AuditLogEntity]),
    AuthModule,
    TasksModule,
    AuditModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
