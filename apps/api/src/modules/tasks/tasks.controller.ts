import { Body, Controller, Delete, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { Permission } from '@lcc/auth';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { RequirePermissions } from '../auth/permissions.decorator';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto } from './dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  @RequirePermissions(Permission.TaskRead)
  list(@Request() req: any) { return this.tasks.list(req.user); }

  @Post()
  @RequirePermissions(Permission.TaskCreate)
  create(@Request() req: any, @Body() body: CreateTaskDto) { return this.tasks.create(req.user, body); }

  @Put(':id')
  @RequirePermissions(Permission.TaskUpdate)
  update(@Request() req: any, @Param('id') id: string, @Body() body: UpdateTaskDto) { return this.tasks.update(req.user, id, body); }

  @Delete(':id')
  @RequirePermissions(Permission.TaskDelete)
  remove(@Request() req: any, @Param('id') id: string) { return this.tasks.remove(req.user, id); }
}
