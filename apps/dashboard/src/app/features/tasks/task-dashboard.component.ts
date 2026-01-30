import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Task, TaskCategory, TaskStatus, UpdateTaskRequest } from '@lcc/data';
import { TaskService } from './task.service';
import { AuthService } from '../../core/auth/auth.service';
import { TaskModalComponent, TaskModalResult } from './task-modal.component';

type StatusColumn = { status: TaskStatus; title: string };

@Component({
  selector: 'app-task-dashboard',
  standalone: true,
  imports: [CommonModule, DragDropModule, TaskModalComponent],
  templateUrl: './task-dashboard.component.html',
})
export class TaskDashboardComponent {
  private readonly tasksApi = inject(TaskService);
  private readonly auth = inject(AuthService);

  readonly columns: StatusColumn[] = [
    { status: TaskStatus.Todo, title: 'Todo' },
    { status: TaskStatus.InProgress, title: 'In Progress' },
    { status: TaskStatus.Done, title: 'Done' },
  ];

  loading = signal(false);
  error = signal<string | null>(null);

  tasks = signal<Task[]>([]);
  query = signal('');
  category = signal<TaskCategory | 'All'>('All');

  modalOpen = signal(false);
  editing = signal<Task | null>(null);

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.category();
    return this.tasks().filter((t) => {
      const matchesQ = !q || t.title.toLowerCase().includes(q) || (t.description ?? '').toLowerCase().includes(q);
      const matchesCat = cat === 'All' || t.category === cat;
      return matchesQ && matchesCat;
    });
  });

  byStatus = computed(() => {
    const items = this.filtered();
    const map: Record<TaskStatus, Task[]> = { [TaskStatus.Todo]: [], [TaskStatus.InProgress]: [], [TaskStatus.Done]: [] };
    for (const t of items) map[t.status].push(t);
    (Object.keys(map) as TaskStatus[]).forEach((s) => map[s].sort((a, b) => a.order - b.order));
    return map;
  });

  constructor() { this.refresh(); }

  refresh() {
    this.loading.set(true);
    this.error.set(null);
    this.tasksApi.list().subscribe({
      next: (tasks) => { this.tasks.set(tasks); this.loading.set(false); },
      error: (err) => { this.error.set(err?.error?.message ?? 'Failed to load tasks'); this.loading.set(false); },
    });
  }

  openCreate(){ this.editing.set(null); this.modalOpen.set(true); }
  openEdit(task:Task){ this.editing.set(task); this.modalOpen.set(true); }
  closeModal(){ this.modalOpen.set(false); this.editing.set(null); }

  onSave(result: TaskModalResult) {
    if (result.type==='create') {
      this.tasksApi.create(result.payload).subscribe({
        next: () => { this.closeModal(); this.refresh(); },
        error: (err) => this.error.set(err?.error?.message ?? 'Create failed'),
      });
      return;
    }
    this.tasksApi.update(result.id, result.payload).subscribe({
      next: () => { this.closeModal(); this.refresh(); },
      error: (err) => this.error.set(err?.error?.message ?? 'Update failed'),
    });
  }

  delete(task:Task){
    if (!confirm('Delete this task?')) return;
    this.tasksApi.remove(task.id).subscribe({
      next: () => this.refresh(),
      error: (err) => this.error.set(err?.error?.message ?? 'Delete failed'),
    });
  }

  drop(status: TaskStatus, event: CdkDragDrop<Task[]>) {
    const map = this.byStatus();
    const target = map[status] ?? [];
    if (event.previousContainer === event.container) {
      moveItemInArray(target, event.previousIndex, event.currentIndex);
      this.persistOrder(target, status);
      return;
    }
    const prevStatus = (event.previousContainer.data?.[0]?.status as TaskStatus | undefined) ?? status;
    const source = map[prevStatus] ?? [];
    transferArrayItem(source, target, event.previousIndex, event.currentIndex);

    const moved = target[event.currentIndex];
    this.tasksApi.update(moved.id, { status }).subscribe({
      next: () => this.persistOrder(target, status),
      error: (err) => this.error.set(err?.error?.message ?? 'Status update failed'),
    });
  }

  private persistOrder(list: Task[], status: TaskStatus) {
    // update local
    const updated = this.tasks().map((t) => {
      if (t.status !== status) return t;
      const idx = list.findIndex((x) => x.id === t.id);
      return idx === -1 ? t : { ...t, order: idx };
    });
    this.tasks.set(updated);

    // persist best-effort
    list.forEach((t, idx) => {
      const payload: UpdateTaskRequest = { order: idx, status };
      this.tasksApi.update(t.id, payload).subscribe({ error: () => void 0 });
    });
  }

  logout(){ this.auth.logout(); }
}
