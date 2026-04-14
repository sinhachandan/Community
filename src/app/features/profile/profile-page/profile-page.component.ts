import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models';
import { UserBadgeComponent } from '../components/user-badge.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe, UserBadgeComponent],
  template: `
    <section class="page"><div class="container">
      <div *ngIf="loading()">Loading profile...</div>
      <div *ngIf="error()" class="error-state">{{ error() }}</div>

      <article *ngIf="user() as u" class="card">
        <header class="header">
          <img *ngIf="u.avatarUrl" [src]="u.avatarUrl" alt="User avatar" class="avatar" />
          <div>
            <h1>{{ u.displayName }}</h1>
            <p>{{ u.email }}</p>
            <app-user-badge [user]="u"></app-user-badge>
          </div>
        </header>

        <section class="section">
          <h3>About</h3>
          <p>{{ u.bio || 'No bio added yet.' }}</p>
        </section>

        <section class="section two-col">
          <div>
            <h3>Joined</h3>
            <p>{{ u.joinedAt | date:'longDate' }}</p>
          </div>
          <div>
            <h3>Expertise</h3>
            <p>{{ (u.expertise?.length ? u.expertise?.join(', ') : 'Not specified') }}</p>
          </div>
        </section>

        <section class="section">
          <h3>Interests</h3>
          <p>{{ (u.interests?.length ? u.interests?.join(', ') : 'Not specified') }}</p>
        </section>

        <div class="actions">
          <a class="btn btn-primary" routerLink="/profile/edit">Edit Profile</a>
          <a class="btn btn-outline" routerLink="/settings/notifications">Notification Settings</a>
        </div>
      </article>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 10% 0%, rgba(59, 130, 246, 0.09), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 900px; margin: 0 auto; }
    .card { border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: #fff; padding: 20px; }
    .header { display: flex; gap: 16px; align-items: center; }
    .avatar { width: 72px; height: 72px; border-radius: var(--radius-pill); object-fit: cover; border: 2px solid var(--color-border); box-shadow: 0 2px 8px rgba(15,23,42,.08); }
    h1 { margin: 0; }
    .section { margin-top: 16px; }
    .section h3 { margin: 0 0 6px; font-size: 14px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .03em; }
    .section p { margin: 0; color: var(--color-text-secondary); }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
    @media (max-width: 768px) {
      .two-col { grid-template-columns: 1fr; }
      .header { flex-direction: column; align-items: flex-start; }
      .card { padding: 16px; }
    }
  `]
})
export class ProfilePageComponent implements OnInit {
  user = signal<User | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(private auth: AuthService, private users: UserService) {}

  ngOnInit(): void {
    const current = this.auth.getCurrentUser();
    if (!current) {
      this.error.set('User not found.');
      this.loading.set(false);
      return;
    }

    this.users.getUserById(current.id).subscribe({
      next: user => {
        this.user.set(user);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load profile.');
        this.loading.set(false);
      }
    });
  }
}
