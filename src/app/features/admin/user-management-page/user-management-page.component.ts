import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { User, UserRole } from '../../../core/models';

@Component({
  selector: 'app-user-management-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="page"><div class="container">
      <header class="row">
        <div>
          <h1>User Management</h1>
          <p class="sub">Search users, review roles, and manage role assignments.</p>
        </div>
        <input [(ngModel)]="query" (ngModelChange)="filter()" placeholder="Search users" aria-label="Search users" />
      </header>

      <div *ngIf="loading()">Loading users...</div>
      <div *ngIf="error()" class="error-state">{{ error() }}</div>

      <div *ngIf="!loading() && filtered().length === 0" class="empty-state"><p>No users found.</p></div>

      <div class="table" *ngIf="!loading() && filtered().length > 0">
        <article class="row-item" *ngFor="let user of filtered()">
          <div>
            <h3>{{ user.displayName }}</h3>
            <p>{{ user.email }}</p>
          </div>
          <div class="controls">
            <span class="status">{{ user.isActive ? 'Active' : 'Inactive' }}</span>
            <select [ngModel]="user.role" (ngModelChange)="changeRole(user, $event)">
              <option value="user">user</option>
              <option value="moderator">moderator</option>
              <option value="admin">admin</option>
            </select>
            <a class="btn btn-outline" [routerLink]="['/profile']">Profile</a>
          </div>
        </article>
      </div>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 85% 0%, rgba(99, 102, 241, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1050px; margin: 0 auto; }
    .row { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; align-items: center; }
    .sub { color: var(--color-text-muted); margin-top: 4px; }
    input, select {
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 8px 10px;
      background: var(--color-surface-muted);
    }
    input:focus, select:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12); background: #fff; }
    .table { display: grid; gap: 10px; margin-top: 14px; }
    .row-item {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 18px 22px;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
      transition: border-color .18s, box-shadow .18s;
    }
    .row-item:hover {
      border-color: #93c5fd;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
    }
    h3 { margin: 0; }
    p { margin: 4px 0 0; color: var(--color-text-muted); }
    .controls { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .status {
      font-size: 12px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: var(--radius-pill);
      background: #ecfdf5;
      color: #065f46;
    }
    @media (max-width: 768px) {
      .row-item { flex-direction: column; align-items: stretch; }
      .controls { justify-content: flex-end; }
    }
  `]
})
export class UserManagementPageComponent implements OnInit {
  users = signal<User[]>([]);
  filtered = signal<User[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  query = '';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.userService.getUsers().subscribe({
      next: users => {
        this.users.set(users);
        this.filtered.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load users.');
        this.loading.set(false);
      }
    });
  }

  filter(): void {
    const q = this.query.trim().toLowerCase();
    if (!q) {
      this.filtered.set(this.users());
      return;
    }

    this.filtered.set(this.users().filter(u =>
      u.displayName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    ));
  }

  changeRole(user: User, role: UserRole): void {
    this.userService.updateUserRole(user.id, role).subscribe({
      next: updated => {
        this.users.set(this.users().map(u => u.id === updated.id ? updated : u));
        this.filter();
      },
      error: () => {
        this.error.set('Unable to update role.');
      }
    });
  }
}
