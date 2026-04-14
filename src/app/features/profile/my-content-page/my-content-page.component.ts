import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { BlogsService } from '../../../core/services/blogs.service';
import { BlogPost } from '../../../core/models';
import { BlogCardComponent } from '../../blogs/components/blog-card.component';

@Component({
  selector: 'app-my-content-page',
  standalone: true,
  imports: [CommonModule, RouterModule, BlogCardComponent],
  template: `
    <section class="page"><div class="container">
      <header class="row">
        <h1>My Content</h1>
        <a class="btn btn-primary" routerLink="/blogs/new">Write Blog</a>
      </header>

      <div class="tabs">
        <button [class.active]="tab() === 'draft'" (click)="setTab('draft')">Drafts</button>
        <button [class.active]="tab() === 'published'" (click)="setTab('published')">Published</button>
      </div>

      <div *ngIf="loading()">Loading your content...</div>
      <div *ngIf="error()" class="error-state">{{ error() }}</div>

      <div *ngIf="!loading() && blogs().length === 0" class="empty-state"><p>No {{ tab() }} blogs yet.</p></div>
      <div class="grid" *ngIf="!loading() && blogs().length > 0">
        <app-blog-card *ngFor="let blog of blogs()" [blog]="blog"></app-blog-card>
      </div>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 85% 0%, rgba(14, 116, 144, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1100px; margin: 0 auto; }
    .row { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
    .tabs { display: flex; gap: 8px; margin: 14px 0; }
    .tabs button {
      border: 1px solid var(--color-border);
      background: #fff;
      border-radius: var(--radius-pill);
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all .18s;
    }
    .tabs button:hover { border-color: #93c5fd; }
    .tabs button.active { background: #eef2ff; color: var(--color-primary); border-color: var(--color-primary); font-weight: 600; }
    .grid { display: grid; gap: 12px; }
  `]
})
export class MyContentPageComponent implements OnInit {
  loading = signal(true);
  error = signal<string | null>(null);
  blogs = signal<BlogPost[]>([]);
  tab = signal<'draft' | 'published'>('draft');

  constructor(private auth: AuthService, private blogsService: BlogsService) {}

  ngOnInit(): void {
    this.reload();
  }

  setTab(next: 'draft' | 'published'): void {
    this.tab.set(next);
    this.reload();
  }

  reload(): void {
    const current = this.auth.getCurrentUser();
    if (!current) {
      this.error.set('No user session found.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.blogsService.getMyBlogs(current.id, this.tab()).subscribe({
      next: data => {
        this.blogs.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load your content.');
        this.loading.set(false);
      }
    });
  }
}
