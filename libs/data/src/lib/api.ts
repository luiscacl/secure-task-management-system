export enum Role { Owner='Owner', Admin='Admin', Viewer='Viewer' }
export enum TaskCategory { Work='Work', Personal='Personal' }
export enum TaskStatus { Todo='Todo', InProgress='InProgress', Done='Done' }

export interface Organization { id: string; name: string; parentId: string | null; }
export interface User { id: string; email: string; role: Role; organizationId: string; }

export interface Task {
  id: string;
  title: string;
  description: string | null;
  category: TaskCategory;
  status: TaskStatus;
  order: number;
  organizationId: string;
  createdById: string;
  updatedAt: string;
}

export interface LoginRequest { email: string; password: string; }
export interface LoginResponse { accessToken: string; user: User; }

export interface CreateTaskRequest { title: string; description: string | null; category: TaskCategory; status: TaskStatus; }
export interface UpdateTaskRequest { title?: string; description?: string | null; category?: TaskCategory; status?: TaskStatus; order?: number; }

export interface AuditLogEntry {
  id: string;
  at: string;
  userId: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  decision: 'ALLOW' | 'DENY';
  reason: string;
}
