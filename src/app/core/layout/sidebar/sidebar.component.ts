import { Component, computed, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationsService } from '../../services/notifications.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed" [class.mobile-open]="mobileOpen">
      <!-- User Section -->
      <div class="sidebar-user" *ngIf="isAuthenticated()">
        <div class="user-avatar">{{ getInitials() }}</div>
        <div class="user-info" *ngIf="!collapsed">
          <span class="user-name">{{ currentUser()?.displayName }}</span>
          <span class="user-role">{{ currentUser()?.role | titlecase }}</span>
        </div>
      </div>

      <!-- New Topic CTA -->
      <div class="sidebar-cta" *ngIf="!collapsed">
        <button class="cta-btn" routerLink="/questions/ask" (click)="closeMobile()">+ New Topic</button>
      </div>
      <div class="sidebar-cta" *ngIf="collapsed">
        <button class="cta-btn cta-icon" routerLink="/questions/ask" (click)="closeMobile()" title="New Topic">+</button>
      </div>

      <!-- Main Navigation -->
      <nav class="sidebar-nav">
        <div class="nav-section">
          <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="closeMobile()">
            <span class="nav-icon">🏠</span>
            <span class="nav-label" *ngIf="!collapsed">Home</span>
          </a>
          <a routerLink="/questions" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">💬</span>
            <span class="nav-label" *ngIf="!collapsed">Questions</span>
          </a>
          <a routerLink="/blogs" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">📝</span>
            <span class="nav-label" *ngIf="!collapsed">Blogs</span>
          </a>
          <a routerLink="/tags" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">🏷️</span>
            <span class="nav-label" *ngIf="!collapsed">Tags</span>
          </a>
          <a routerLink="/topics" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">📂</span>
            <span class="nav-label" *ngIf="!collapsed">Topics</span>
          </a>
          <a routerLink="/search" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">🔍</span>
            <span class="nav-label" *ngIf="!collapsed">Search</span>
          </a>
        </div>

        <div class="nav-divider"></div>

        <!-- Account Section -->
        <div class="nav-section" *ngIf="isAuthenticated()">
          <span class="nav-section-title" *ngIf="!collapsed">ACCOUNT</span>
          <a routerLink="/profile" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">👤</span>
            <span class="nav-label" *ngIf="!collapsed">Profile</span>
          </a>
          <a routerLink="/my-content" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">📄</span>
            <span class="nav-label" *ngIf="!collapsed">My Content</span>
          </a>
          <a routerLink="/notifications" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">🔔</span>
            <span class="nav-label" *ngIf="!collapsed">Notifications</span>
            <span class="nav-badge" *ngIf="unreadCount() > 0 && !collapsed">{{ unreadCount() }}</span>
          </a>
          <a routerLink="/settings/notifications" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">⚙️</span>
            <span class="nav-label" *ngIf="!collapsed">Settings</span>
          </a>
        </div>

        <!-- Admin Section -->
        <div class="nav-section" *ngIf="isAuthenticated() && (isModerator() || isAdmin())">
          <div class="nav-divider"></div>
          <span class="nav-section-title" *ngIf="!collapsed">ADMIN</span>
          <a *ngIf="isModerator()" routerLink="/moderation" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">🛡️</span>
            <span class="nav-label" *ngIf="!collapsed">Moderation</span>
          </a>
          <a *ngIf="isAdmin()" routerLink="/admin/users" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">🔧</span>
            <span class="nav-label" *ngIf="!collapsed">Admin Panel</span>
          </a>
          <a *ngIf="isAdmin()" routerLink="/analytics" routerLinkActive="active" (click)="closeMobile()">
            <span class="nav-icon">📊</span>
            <span class="nav-label" *ngIf="!collapsed">Analytics</span>
          </a>
        </div>
      </nav>

      <!-- Bottom Section -->
      <div class="sidebar-bottom">
        <div class="nav-divider"></div>
        <button *ngIf="isAuthenticated()" class="logout-link" (click)="logout()">
          <span class="nav-icon">🚪</span>
          <span class="nav-label" *ngIf="!collapsed">Logout</span>
        </button>
        <div *ngIf="!isAuthenticated() && !collapsed" class="auth-section">
          <a routerLink="/login" class="auth-link" (click)="closeMobile()">Login</a>
          <a routerLink="/register" class="auth-link primary" (click)="closeMobile()">Sign Up</a>
        </div>
      </div>
    </aside>

    <!-- Mobile overlay -->
    <div class="sidebar-overlay" *ngIf="mobileOpen" (click)="closeMobile()"></div>
  `,
  styles: [`
    .sidebar {
      width: 240px;
      height: 100vh;
      position: sticky;
      top: 0;
      background: white;
      border-right: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      overflow-x: hidden;
      flex-shrink: 0;
      transition: width 0.2s ease;
      z-index: 200;
    }

    .sidebar.collapsed {
      width: 64px;
    }

    /* ── User ── */
    .sidebar-user {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px 12px;
    }

    .user-avatar {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: linear-gradient(135deg, #dbeafe, #c7d2fe);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 15px;
      color: var(--color-primary);
      flex-shrink: 0;
    }

    .collapsed .user-avatar { margin: 0 auto; }

    .user-info { min-width: 0; }

    .user-name {
      display: block;
      font-size: 14px;
      font-weight: 700;
      color: var(--color-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-role {
      display: block;
      font-size: 12px;
      color: var(--color-text-soft);
    }

    /* ── CTA ── */
    .sidebar-cta { padding: 8px 12px; }

    .cta-btn {
      width: 100%;
      padding: 10px 16px;
      background: var(--color-primary);
      color: white;
      border: none;
      border-radius: var(--radius-md);
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.18s;
      &:hover { background: var(--color-primary-hover); }
    }

    .cta-icon {
      padding: 10px;
      font-size: 18px;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto;
    }

    /* ── Navigation ── */
    .sidebar-nav {
      flex: 1;
      padding: 4px 0;
      overflow-y: auto;
    }

    .nav-section { padding: 4px 8px; }

    .nav-section-title {
      display: block;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-text-soft);
      padding: 12px 12px 6px;
    }

    .nav-section a,
    .logout-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 12px;
      border-radius: var(--radius-md);
      text-decoration: none;
      color: var(--color-text-secondary);
      font-size: 14px;
      font-weight: 500;
      transition: all 0.15s;
      cursor: pointer;
      border: none;
      background: none;
      width: 100%;
      text-align: left;

      &:hover {
        background: var(--color-surface-muted);
        color: var(--color-text);
      }

      &.active {
        background: var(--color-primary-light);
        color: var(--color-primary);
        font-weight: 600;
      }
    }

    .collapsed .nav-section a,
    .collapsed .logout-link {
      justify-content: center;
      padding: 10px;
    }

    .nav-icon {
      font-size: 18px;
      width: 22px;
      text-align: center;
      flex-shrink: 0;
    }

    .nav-label { white-space: nowrap; }

    .nav-badge {
      margin-left: auto;
      background: var(--color-danger);
      color: white;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: var(--radius-pill);
      min-width: 20px;
      text-align: center;
    }

    .nav-divider {
      height: 1px;
      background: var(--color-border);
      margin: 6px 16px;
    }

    /* ── Bottom ── */
    .sidebar-bottom {
      padding: 8px 8px 16px;
    }

    .logout-link {
      color: var(--color-danger) !important;
      &:hover { background: var(--color-danger-bg) !important; }
    }

    .auth-section {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 8px 4px;
    }

    .auth-link {
      display: block;
      text-align: center;
      padding: 9px 16px;
      border-radius: var(--radius-md);
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      color: var(--color-primary);
      border: 1px solid var(--color-border);
      transition: all 0.18s;

      &:hover { background: var(--color-primary-light); }

      &.primary {
        background: var(--color-primary);
        color: white;
        border-color: var(--color-primary);
        &:hover { background: var(--color-primary-hover); }
      }
    }

    /* ── Mobile ── */
    .sidebar-overlay {
      display: none;
    }

    @media (max-width: 768px) {
      .sidebar {
        position: fixed;
        left: -260px;
        top: 0;
        width: 240px;
        box-shadow: none;
        transition: left 0.25s ease, box-shadow 0.25s ease;

        &.mobile-open {
          left: 0;
          box-shadow: var(--shadow-lg);
        }
      }

      .sidebar.collapsed { width: 240px; left: -260px; }
      .sidebar.collapsed.mobile-open { left: 0; }

      .sidebar-overlay {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.3);
        z-index: 199;
      }
    }
  `]
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Output() mobileClose = new EventEmitter<void>();

  constructor(
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private router: Router
  ) {}

  currentUser = this.authService.currentUser;
  isAuthenticated = this.authService.isAuthenticated;
  unreadCount = computed(() => this.notificationsService.unreadCount());

  isModerator(): boolean {
    return this.currentUser()?.role === 'moderator' || this.currentUser()?.role === 'admin';
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'admin';
  }

  getInitials(): string {
    const user = this.currentUser();
    if (!user) return '?';
    return user.displayName.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  closeMobile(): void {
    this.mobileClose.emit();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/home']);
    this.closeMobile();
  }
}
