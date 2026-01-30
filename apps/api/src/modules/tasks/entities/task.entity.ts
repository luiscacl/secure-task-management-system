import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { TaskCategory, TaskStatus } from '@lcc/data';

@Entity('tasks')
export class TaskEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'text' })
  category!: TaskCategory;

  @Column({ type: 'text' })
  status!: TaskStatus;

  @Column({ type: 'integer' })
  order!: number;

  @Column({ type: 'text' })
  organizationId!: string;

  @Column({ type: 'text' })
  createdById!: string;

  @UpdateDateColumn()
  updatedAt!: Date;
}
