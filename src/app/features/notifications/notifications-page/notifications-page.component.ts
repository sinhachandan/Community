import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationsService } from '../../../core/services/notifications.service';
import { Notification } from '../../../core/models';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  template: `
    <section class="page"><div class="container">
      <header class="row">
        <div>
          <h1>Notifications</h1>
          <p class="sub">Stay updated on activity that matters to you.</p>
        </div>
        <div class="actions">
          <button class="btn btn-outline" (click)="setFilter('all')" [class.active]="filter()==='all'">All</button>
          <button class="btn btn-outline" (click)="setFilter('unread')" [class.active]="filter()==='unread'">Unread</button>
          <button class="btn btn-primary" (click)="markAllRead()" [disabled]="markingAll() || unreadCount()===0">Mark all as read</button>
        </div>
      </header>

      <div *ngIf="loading()">Loading notifications...</div>
      <div *ngIf="error()" class="error-state">{{ error() }}</div>

      <div *ngIf="!loading() && visible().length === 0" class="empty-state">
        <p>No notifications in this view.</p>
      </div>

      <div class="list" *ngIf="!loading() && visible().length > 0">
        <article class="item" *ngFor="let n of visible()" [class.unread]="!n.isRead">
          <div class="body">
            <p>{{ n.message }}</p>
            <small>{{ n.createdAt | date:'short' }}</small>
          </div>
          <div class="item-actions">
            <button class="btn btn-text" *ngIf="!n.isRead" (click)="markRead(n)">Mark read</button>
            <a class="btn btn-text" *ngIf="n.actionUrl" [routerLink]="n.actionUrl">Open</a>
          </div>
        </article>
      </div>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 88% 0%, rgba(14, 116, 144, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1080px; margin: 0 auto; }
    .row { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
    .sub { margin-top: 4px; color: var(--color-text-muted); }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .btn.active { border-color: var(--color-primary); color: var(--color-primary); background: #eef2ff; }
    .list { display: grid; gap: 10px; margin-top: 12px; }
    .item {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 12px 14px;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      transition: border-color .18s, box-shadow .18s;
    }
    .item:hover {
      border-color: #93c5fd;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
    }
    .item.unread { border-left: 4px solid var(--color-primary); background: #f8fbff; }
    .body p { margin: 0 0 6px; }
    .body small { color: var(--color-text-muted); }
    .item-actions { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
    @media (max-width: 640px) {
      .item { flex-direction: column; }
      .item-actions { align-self: flex-end; }
    }
  `]
})
export class NotificationsPageComponent implements OnInit {
  loading = signal(true);
  error = signal<string | null>(null);
  notifications = signal<Notification[]>([]);
  filter = signal<'all' | 'unread'>('all');
  markingAll = signal(false);

  unreadCount = computed(() => this.notifications().filter(n => !n.isRead).length);
  visible = computed(() => this.filter() === 'all' ? this.notifications() : this.notifications().filter(n => !n.isRead));

  constructor(private notificationsService: NotificationsService) {}

  ngOnInit(): void {
    this.reload();
  }

  setFilter(filter: 'all' | 'unread'): void {
    this.filter.set(filter);
  }

  reload(): void {
    this.loading.set(true);
    this.notificationsService.getNotifications().subscribe({
      next: items => {
        this.notifications.set(items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load notifications.');
        this.loading.set(false);
      }
    });
  }

  markRead(notification: Notification): void {
    this.notificationsService.markAsRead(notification.id).subscribe({
      next: updated => {
        this.notifications.set(this.notifications().map(n => n.id === updated.id ? updated : n));
      },
      error: () => this.error.set('Failed to mark notification as read.')
    });
  }

  markAllRead(): void {
    this.markingAll.set(true);
    this.notificationsService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.set(this.notifications().map(n => ({ ...n, isRead: true })));
        this.markingAll.set(false);
      },
      error: () => {
        this.error.set('Failed to mark all notifications as read.');
        this.markingAll.set(false);
      }
    });
  }
}
