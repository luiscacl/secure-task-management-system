import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role, TaskCategory, TaskStatus } from '@lcc/data';
import { OrganizationEntity } from '../modules/org/entities/organization.entity';
import { UserEntity } from '../modules/users/entities/user.entity';
import { TaskEntity } from '../modules/tasks/entities/task.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(OrganizationEntity) private readonly orgs: Repository<OrganizationEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(TaskEntity) private readonly tasks: Repository<TaskEntity>,
  ) {}

  async onModuleInit() {
    if ((await this.users.count()) > 0) return;

    const acme = await this.orgs.save(this.orgs.create({ name: 'Acme', parentId: null }));
    const child = await this.orgs.save(this.orgs.create({ name: 'Acme - Child', parentId: acme.id }));

    const passwordHash = await bcrypt.hash('password!', 10);

    const owner = await this.users.save(this.users.create({ email: 'owner@acme.com', passwordHash, role: Role.Owner, organizationId: acme.id }));
    const admin = await this.users.save(this.users.create({ email: 'admin@acme.com', passwordHash, role: Role.Admin, organizationId: acme.id }));
    await this.users.save(this.users.create({ email: 'viewer@acme.com', passwordHash, role: Role.Viewer, organizationId: child.id }));

    await this.tasks.save([
      this.tasks.create({ title: 'Prepare quarterly report', description: 'Draft and share.', category: TaskCategory.Work, status: TaskStatus.Todo, order: 0, organizationId: acme.id, createdById: owner.id }),
      this.tasks.create({ title: 'Buy groceries', description: null, category: TaskCategory.Personal, status: TaskStatus.InProgress, order: 0, organizationId: child.id, createdById: admin.id }),
    ]);
  }
}
