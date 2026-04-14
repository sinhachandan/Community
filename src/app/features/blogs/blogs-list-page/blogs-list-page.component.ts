import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BlogsService } from '../../../core/services/blogs.service';
import { BlogPost, BlogFilters } from '../../../core/models';
import { BlogCardComponent } from '../components/blog-card.component';

@Component({
  selector: 'app-blogs-list-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, BlogCardComponent],
  template: `
    <section class="page">
      <div class="container">
        <header class="header-row">
          <div>
            <h1>Blogs</h1>
            <p>Explore engineering insights from the community.</p>
          </div>
          <a class="btn btn-primary" routerLink="/blogs/new">Write Blog</a>
        </header>

        <div class="filters">
          <input [(ngModel)]="searchTerm" (ngModelChange)="applyFilters()" placeholder="Search blogs" aria-label="Search blogs" />
          <select [(ngModel)]="sortBy" (ngModelChange)="applyFilters()" aria-label="Sort blogs">
            <option value="latest">Latest</option>
            <option value="mostLiked">Most liked</option>
            <option value="mostViewed">Most viewed</option>
            <option value="trending">Trending</option>
          </select>
        </div>

        <div *ngIf="loading()" class="loading">Loading blogs...</div>
        <div *ngIf="error()" class="error-state">{{ error() }}</div>

        <div *ngIf="!loading() && blogs().length === 0" class="empty-state">
          <p>No published blogs found.</p>
        </div>

        <div class="grid" *ngIf="!loading() && blogs().length > 0">
          <app-blog-card *ngFor="let blog of blogs()" [blog]="blog"></app-blog-card>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 90% 0%, rgba(14, 116, 144, 0.08), transparent 30%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1100px; margin: 0 auto; }
    .header-row { display: flex; justify-content: space-between; gap: 16px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }
    .header-row p { margin: 6px 0 0; color: var(--color-text-muted); }
    .filters {
      display: grid;
      grid-template-columns: 1fr 220px;
      gap: 10px;
      margin: 14px 0 18px;
      padding: 12px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: #fff;
    }
    .filters input, .filters select {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      background: var(--color-surface-muted);
    }
    .filters input:focus, .filters select:focus {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12);
      background: #fff;
    }
    .grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
    .loading { color: var(--color-text-muted); }
    @media (max-width: 768px) { .filters { grid-template-columns: 1fr; } }
  `]
})
export class BlogsListPageComponent implements OnInit {
  blogs = signal<BlogPost[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  searchTerm = '';
  sortBy: BlogFilters['sortBy'] = 'latest';

  constructor(private blogsService: BlogsService) {}

  ngOnInit(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    this.loading.set(true);
    this.error.set(null);
    const filters: BlogFilters = {
      status: 'published',
      searchTerm: this.searchTerm.trim() || undefined,
      sortBy: this.sortBy || 'latest'
    };

    this.blogsService.getBlogs(filters).subscribe({
      next: data => {
        this.blogs.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load blogs.');
        this.loading.set(false);
      }
    });
  }
}
