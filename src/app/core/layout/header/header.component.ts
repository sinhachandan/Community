import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <header class="header">
      <div class="header-container">
        <!-- Sidebar Toggle (desktop) -->
        <button class="sidebar-toggle desktop-only" (click)="toggleSidebar.emit()" aria-label="Toggle sidebar">☰</button>

        <!-- Mobile Sidebar Toggle -->
        <button class="sidebar-toggle mobile-only" (click)="toggleMobileSidebar.emit()" aria-label="Open menu">☰</button>

        <!-- Logo -->
        <a routerLink="/" class="logo-link">
          <img src="assets/images/alv-logo.svg" alt="ALV Community" class="logo-img" />
        </a>

        <!-- Search Bar -->
        <div class="search-container">
          <input
            type="text"
            class="search-input"
            placeholder="Search questions, blogs, tags..."
            (keydown.enter)="onSearch($event)"
          />
        </div>

        <div class="header-right"></div>
      </div>
    </header>
  `,
  styles: [`
    .header {
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--color-border);
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.05);
    }

    .header-container {
      padding: 0 20px;
      display: flex;
      align-items: center;
      height: 64px;
      gap: 16px;
    }

    .sidebar-toggle {
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      padding: 6px 8px;
      border-radius: var(--radius-md);
      color: var(--color-text-muted);
      transition: background 0.15s;
      flex-shrink: 0;
      &:hover { background: var(--color-surface-muted); }
    }

    .desktop-only { display: block; }
    .mobile-only { display: none; }

    .logo-link {
      display: flex;
      align-items: center;
      text-decoration: none;
      flex-shrink: 0;
    }

    .logo-img { height: 28px; width: auto; }

    .search-container { flex: 1; max-width: 520px; margin: 0 auto; }

    .search-input {
      width: 100%;
      padding: 9px 16px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-pill);
      font-size: 14px;
      background: var(--color-surface-muted);
      transition: all 0.2s;
      color: var(--color-text);
      &:focus {
        outline: none;
        background: white;
        border-color: var(--color-primary);
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
      }
      &::placeholder { color: var(--color-text-soft); }
    }

    .header-right { margin-left: auto; }

    @media (max-width: 768px) {
      .desktop-only { display: none; }
      .mobile-only { display: block; }
      .logo-img { height: 24px; }
      .header-container { padding: 0 12px; height: 56px; }
    }
  `]
})
export class HeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() toggleMobileSidebar = new EventEmitter<void>();

  constructor(private router: Router) {}

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value.trim()) {
      this.router.navigate(['/search'], { queryParams: { q: input.value } });
    }
  }
}
