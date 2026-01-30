import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges, inject, signal, OnChanges } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateTaskRequest, Task, TaskCategory, TaskStatus, UpdateTaskRequest } from '@lcc/data';

export type TaskModalResult =
  | { type: 'create'; payload: CreateTaskRequest }
  | { type: 'update'; id: string; payload: UpdateTaskRequest };

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-modal.component.html',
})
export class TaskModalComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() task: Task | null = null;
  @Output() cancel = new EventEmitter<void>();
  @Output() save = new EventEmitter<TaskModalResult>();

  readonly categories = [TaskCategory.Work, TaskCategory.Personal] as const;
  readonly statuses = [TaskStatus.Todo, TaskStatus.InProgress, TaskStatus.Done] as const;

  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    category: [TaskCategory.Work, [Validators.required]],
    status: [TaskStatus.Todo, [Validators.required]],
  });

  ngOnChanges(changes: SimpleChanges) {
    if (!changes['task']) return;

    if (!this.task) {
      this.form.patchValue({ title:'', description:'', category: TaskCategory.Work, status: TaskStatus.Todo });
      return;
    }
    this.form.patchValue({
      title: this.task.title,
      description: this.task.description ?? '',
      category: this.task.category,
      status: this.task.status,
    });
  }

  submit() {
    this.error.set(null);
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const { title, description, category, status } = this.form.getRawValue();
    const normalizedDescription = description.trim()==='' ? null : description;

    if (!this.task) {
      this.save.emit({ type:'create', payload:{ title, description: normalizedDescription, category, status } });
      return;
    }
    this.save.emit({ type:'update', id: this.task.id, payload:{ title, description: normalizedDescription, category, status } });
  }
}
