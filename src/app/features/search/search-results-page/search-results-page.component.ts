import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { SearchService, SearchResults } from '../../../core/services/search.service';

type SearchTab = 'all' | 'questions' | 'blogs' | 'users' | 'topics';

@Component({
  selector: 'app-search-results-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="page">
      <div class="container">
        <h1>Search</h1>
        <div class="search-bar">
          <input [(ngModel)]="query" (keydown.enter)="runSearch()" placeholder="Search across all content" aria-label="Global search" />
          <button class="btn btn-primary" (click)="runSearch()">Search</button>
        </div>

        <div class="tabs">
          <button *ngFor="let t of tabs" (click)="activeTab.set(t)" [class.active]="activeTab()===t">{{ t }}</button>
        </div>

        <div *ngIf="loading()">Searching...</div>
        <div *ngIf="error()" class="error-state">{{ error() }}</div>

        <ng-container *ngIf="!loading() && !error()">
          <section *ngIf="shouldShow('questions')">
            <h2>Questions ({{ results().questions.length }})</h2>
            <article class="item" *ngFor="let q of results().questions">
              <a [routerLink]="['/questions', q.id]">{{ q.title }}</a>
            </article>
          </section>

          <section *ngIf="shouldShow('blogs')">
            <h2>Blogs ({{ results().blogs.length }})</h2>
            <article class="item" *ngFor="let b of results().blogs">
              <a [routerLink]="['/blogs', b.id]">{{ b.title }}</a>
            </article>
          </section>

          <section *ngIf="shouldShow('users')">
            <h2>Users ({{ results().users.length }})</h2>
            <article class="item" *ngFor="let u of results().users">
              <strong>{{ u.displayName }}</strong>
              <span>{{ u.email }}</span>
            </article>
          </section>

          <section *ngIf="shouldShow('topics')">
            <h2>Topics ({{ results().topics.length }})</h2>
            <article class="item" *ngFor="let t of results().topics">
              <a [routerLink]="['/topics', t.slug]">{{ t.name }}</a>
            </article>
          </section>

          <div class="empty-state" *ngIf="isCompletelyEmpty()">
            <p>No results found.</p>
          </div>
        </ng-container>
      </div>
    </section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 50% 0%, rgba(14, 116, 144, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1080px; margin: 0 auto; }
    .search-bar {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 10px;
      margin: 14px 0;
      padding: 18px 22px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: #fff;
    }
    .search-bar input {
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 10px 12px;
      background: var(--color-surface-muted);
    }
    .search-bar input:focus {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12);
      background: #fff;
    }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
    .tabs button {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-pill);
      background: #fff;
      padding: 8px 14px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      text-transform: capitalize;
      transition: all .18s;
    }
    .tabs button:hover { border-color: #93c5fd; }
    .tabs button.active { border-color: var(--color-primary); background: #eef2ff; color: var(--color-primary); font-weight: 600; }
    section { margin-top: 18px; }
    .item {
      border-bottom: 1px solid #f1f5f9;
      padding: 12px 0;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    @media (max-width: 640px) { .search-bar { grid-template-columns: 1fr; } }
  `]
})
export class SearchResultsPageComponent implements OnInit {
  query = '';
  loading = signal(false);
  error = signal<string | null>(null);
  activeTab = signal<SearchTab>('all');
  results = signal<SearchResults>({ questions: [], blogs: [], users: [], topics: [] });
  tabs: SearchTab[] = ['all', 'questions', 'blogs', 'users', 'topics'];

  constructor(private route: ActivatedRoute, private router: Router, private searchService: SearchService) {}

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap.get('q') || '';
    this.query = q;
    if (q.trim()) this.runSearch(false);
  }

  runSearch(updateUrl = true): void {
    const q = this.query.trim();
    if (!q) {
      this.results.set({ questions: [], blogs: [], users: [], topics: [] });
      return;
    }

    if (updateUrl) {
      this.router.navigate(['/search'], { queryParams: { q } });
    }

    this.loading.set(true);
    this.error.set(null);

    this.searchService.globalSearch(q).subscribe({
      next: data => {
        this.results.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Search failed. Please try again.');
        this.loading.set(false);
      }
    });
  }

  shouldShow(section: Exclude<SearchTab, 'all'>): boolean {
    return this.activeTab() === 'all' || this.activeTab() === section;
  }

  isCompletelyEmpty(): boolean {
    const r = this.results();
    return r.questions.length + r.blogs.length + r.users.length + r.topics.length === 0;
  }
}
