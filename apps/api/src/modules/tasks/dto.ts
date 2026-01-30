import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { TaskCategory, TaskStatus } from '@lcc/data';

export class CreateTaskDto {
  @IsString() @MinLength(2) title!: string;
  @IsOptional() @IsString() description!: string | null;
  @IsEnum(TaskCategory) category!: TaskCategory;
  @IsEnum(TaskStatus) status!: TaskStatus;
}

export class UpdateTaskDto {
  @IsOptional() @IsString() @MinLength(2) title?: string;
  @IsOptional() @IsString() description?: string | null;
  @IsOptional() @IsEnum(TaskCategory) category?: TaskCategory;
  @IsOptional() @IsEnum(TaskStatus) status?: TaskStatus;
  @IsOptional() @IsInt() @Min(0) order?: number;
}
