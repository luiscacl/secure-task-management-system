import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { TaskEntity } from './entities/task.entity';
import { CreateTaskDto, UpdateTaskDto } from './dto';
import { OrgService } from '../org/org.service';
import { Role, Task } from '@lcc/data';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity) private readonly repo: Repository<TaskEntity>,
    private readonly orgs: OrgService,
    private readonly audit: AuditService,
  ) {}

  private toTask(e: TaskEntity): Task {
    return {
      id: e.id,
      title: e.title,
      description: e.description,
      category: e.category,
      status: e.status,
      order: e.order,
      organizationId: e.organizationId,
      createdById: e.createdById,
      updatedAt: e.updatedAt.toISOString(),
    };
  }

  async list(user: { id: string; role: Role; organizationId: string }): Promise<Task[]> {
    const orgIds = await this.orgs.accessibleOrgIds(user);
    const tasks = await this.repo.find({ where: { organizationId: In(orgIds) }, order: { status: 'ASC' as any, order: 'ASC' as any } });
    await this.audit.log(user.id, 'tasks_list', 'task', null, 'ALLOW', `orgIds=${orgIds.length}`);
    return tasks.map((t) => this.toTask(t));
  }

  async create(user: { id: string; role: Role; organizationId: string }, dto: CreateTaskDto): Promise<Task> {
    const last = await this.repo.findOne({ where: { organizationId: user.organizationId, status: dto.status as any }, order: { order: 'DESC' as any } });
    const entity = this.repo.create({
      title: dto.title,
      description: dto.description ?? null,
      category: dto.category,
      status: dto.status,
      order: (last?.order ?? -1) + 1,
      organizationId: user.organizationId,
      createdById: user.id,
    });
    const saved = await this.repo.save(entity);
    await this.audit.log(user.id, 'task_create', 'task', saved.id, 'ALLOW', 'OK');
    return this.toTask(saved);
  }

  async update(user: { id: string; role: Role; organizationId: string }, id: string, dto: UpdateTaskDto): Promise<Task> {
    const orgIds = await this.orgs.accessibleOrgIds(user);
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Task not found');
    if (!orgIds.includes(entity.organizationId)) {
      await this.audit.log(user.id, 'task_update', 'task', id, 'DENY', 'Task not in scope');
      throw new ForbiddenException('Task not in scope');
    }

    if (dto.title !== undefined) entity.title = dto.title;
    if (dto.description !== undefined) entity.description = dto.description;
    if (dto.category !== undefined) entity.category = dto.category;
    if (dto.status !== undefined) entity.status = dto.status;
    if (dto.order !== undefined) entity.order = dto.order;

    const saved = await this.repo.save(entity);
    await this.audit.log(user.id, 'task_update', 'task', id, 'ALLOW', 'OK');
    return this.toTask(saved);
  }

  async remove(user: { id: string; role: Role; organizationId: string }, id: string) {
    const orgIds = await this.orgs.accessibleOrgIds(user);
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Task not found');
    if (!orgIds.includes(entity.organizationId)) {
      await this.audit.log(user.id, 'task_delete', 'task', id, 'DENY', 'Task not in scope');
      throw new ForbiddenException('Task not in scope');
    }
    await this.repo.remove(entity);
    await this.audit.log(user.id, 'task_delete', 'task', id, 'ALLOW', 'OK');
  }
}
