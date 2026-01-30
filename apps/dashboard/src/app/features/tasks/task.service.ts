import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { CreateTaskRequest, Task, UpdateTaskRequest } from '@lcc/data';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly apiBase = 'http://localhost:3333';

  constructor(private readonly http: HttpClient) {}

  list() {
    return this.http.get<Task[]>(`${this.apiBase}/tasks`);
  }

  create(payload: CreateTaskRequest) {
    return this.http.post<Task>(`${this.apiBase}/tasks`, payload);
  }

  update(id: string, payload: UpdateTaskRequest) {
    return this.http.put<Task>(`${this.apiBase}/tasks/${id}`, payload);
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.apiBase}/tasks/${id}`);
  }
}
