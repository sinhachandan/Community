import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TagsService, TagWithCounts } from '../../../core/services/tags.service';

@Component({
  selector: 'app-tags-list-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="page">
      <div class="container">
        <header class="page-header">
          <div>
            <h1>Tags</h1>
            <p class="subtitle">Browse tags to discover questions and blog posts across the community.</p>
          </div>
        </header>

        <!-- Search -->
        <div class="search-bar">
          <span class="search-icon">🔍</span>
          <input
            class="search-input"
            [(ngModel)]="query"
            (ngModelChange)="filterTags()"
            placeholder="Filter tags by name…"
            aria-label="Filter tags"
          />
          <span class="result-count" *ngIf="query.trim()">{{ filtered().length }} result{{ filtered().length !== 1 ? 's' : '' }}</span>
        </div>

        <!-- Loading -->
        <div *ngIf="loading()" class="loading-grid">
          <div class="skeleton-card" *ngFor="let i of [1,2,3,4,5,6]"></div>
        </div>

        <!-- Error -->
        <div *ngIf="error()" class="error-state">{{ error() }}</div>

        <!-- Tag Grid -->
        <div class="grid" *ngIf="!loading() && filtered().length > 0">
          <a class="tag-card" *ngFor="let tag of filtered()" [routerLink]="['/tags', tag.slug]">
            <div class="tag-card-header">
              <span class="tag-hash">#</span>
              <h3>{{ tag.name }}</h3>
            </div>
            <p class="tag-desc" *ngIf="tag.description">{{ tag.description }}</p>
            <div class="tag-counts">
              <span class="count-chip questions-chip">
                <span class="count-num">{{ tag.questionCount }}</span> Questions
              </span>
              <span class="count-chip blogs-chip">
                <span class="count-num">{{ tag.blogCount }}</span> Blogs
              </span>
              <span class="count-chip total-chip">
                <span class="count-num">{{ tag.totalCount }}</span> Total
              </span>
            </div>
          </a>
        </div>

        <!-- Empty -->
        <div *ngIf="!loading() && filtered().length === 0" class="empty-state">
          <p *ngIf="query.trim()">No tags matching "<strong>{{ query }}</strong>"</p>
          <p *ngIf="!query.trim()">No tags available yet.</p>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 48px;
      background: radial-gradient(circle at 8% 0%, rgba(37, 99, 235, 0.06), transparent 28%), var(--color-surface-muted, #f8fafc);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1100px; margin: 0 auto; }

    .page-header h1 { margin: 0 0 4px; }
    .subtitle { margin: 0 0 18px; color: var(--color-text-muted, #64748b); font-size: 15px; }

    /* ─── Search ─── */
    .search-bar {
      display: flex; align-items: center; gap: 10px;
      background: #fff;
      border: 1px solid var(--color-border, #e2e8f0);
      border-radius: var(--radius-md, 8px);
      padding: 0 14px; margin-bottom: 20px;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .search-bar:focus-within {
      border-color: var(--color-primary, #2563eb);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
    .search-icon { font-size: 16px; color: var(--color-text-muted, #94a3b8); }
    .search-input {
      flex: 1; border: none; outline: none;
      padding: 12px 0; font-size: 14px;
      background: transparent;
    }
    .result-count {
      font-size: 12px; color: var(--color-text-muted, #94a3b8);
      white-space: nowrap;
    }

    /* ─── Grid ─── */
    .grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    /* ─── Tag Card ─── */
    .tag-card {
      display: flex; flex-direction: column;
      background: #fff;
      border: 1px solid var(--color-border, #e2e8f0);
      border-left: 4px solid #cbd5e1;
      border-radius: var(--radius-lg, 10px);
      padding: 18px 20px;
      text-decoration: none;
      transition: border-color 0.2s, box-shadow 0.2s, transform 0.15s;
    }
    .tag-card:hover {
      border-color: #93c5fd;
      border-left-color: var(--color-primary, #2563eb);
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.07);
      transform: translateY(-2px);
    }
    .tag-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .tag-hash {
      font-size: 18px; font-weight: 700;
      color: var(--color-primary, #2563eb); opacity: 0.7;
    }
    .tag-card h3 { margin: 0; font-size: 16px; color: var(--color-text-primary, #1e293b); }
    .tag-desc {
      color: var(--color-text-secondary, #475569);
      font-size: 13px; line-height: 1.4;
      margin: 0 0 12px;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .tag-counts {
      display: flex; gap: 8px; flex-wrap: wrap; margin-top: auto;
    }
    .count-chip {
      font-size: 12px; font-weight: 500;
      padding: 3px 10px; border-radius: 12px;
    }
    .count-num { font-weight: 700; }
    .questions-chip { background: #eff6ff; color: #2563eb; }
    .blogs-chip { background: #f5f3ff; color: #7c3aed; }
    .total-chip { background: #f0fdf4; color: #16a34a; }

    /* ─── States ─── */
    .error-state {
      text-align: center; padding: 40px; color: var(--color-danger, #dc2626);
      background: #fff; border-radius: var(--radius-lg, 10px);
      border: 1px solid var(--color-border, #e2e8f0);
    }
    .empty-state {
      text-align: center; padding: 48px 24px;
      color: var(--color-text-muted, #64748b);
      background: #fff; border-radius: var(--radius-lg, 10px);
      border: 1px dashed var(--color-border, #e2e8f0);
    }
    .loading-grid {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px;
    }
    .skeleton-card {
      height: 140px; border-radius: 10px;
      background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
      background-size: 200% 100%; animation: shimmer 1.5s infinite;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    /* ─── Responsive ─── */
    @media (max-width: 900px) {
      .grid, .loading-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 550px) {
      .grid, .loading-grid { grid-template-columns: 1fr; }
      .tag-counts { gap: 6px; }
    }
  `]
})
export class TagsListPageComponent implements OnInit {
  loading = signal(true);
  error = signal<string | null>(null);
  tags = signal<TagWithCounts[]>([]);
  filtered = signal<TagWithCounts[]>([]);
  query = '';

  constructor(private tagsService: TagsService) {}

  ngOnInit(): void {
    this.tagsService.getTagsWithCounts().subscribe({
      next: data => {
        this.tags.set(data);
        this.filtered.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load tags.');
        this.loading.set(false);
      }
    });
  }

  filterTags(): void {
    const q = this.query.trim().toLowerCase();
    if (!q) {
      this.filtered.set(this.tags());
      return;
    }
    this.filtered.set(this.tags().filter(t =>
      t.name.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q))
    ));
  }
}
