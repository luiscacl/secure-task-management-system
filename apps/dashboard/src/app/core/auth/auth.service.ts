import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, LoginResponse, User } from '@lcc/data';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

const TOKEN_KEY='lcc_token';
const USER_KEY='lcc_user';

@Injectable({ providedIn:'root' })
export class AuthService {
  private readonly apiBase='http://localhost:3333';
  user = signal<User | null>(this.loadUser());

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  login(req: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.apiBase}/auth/login`, req).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.accessToken);
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this.user.set(res.user);
        this.router.navigateByUrl('/');
      }),
    );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
    this.router.navigateByUrl('/login');
  }

  getToken(): string | null { return localStorage.getItem(TOKEN_KEY); }

  private loadUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as User; } catch { return null; }
  }
}
