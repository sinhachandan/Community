import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TopicsService } from '../../../core/services/topics.service';
import { Topic } from '../../../core/models';

@Component({
  selector: 'app-topics-list-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="page">
      <div class="container">
        <header class="header-row">
          <div>
            <h1>Topics</h1>
            <p>Browse domains and discover relevant questions and blogs.</p>
          </div>
        </header>

        <input class="search" [(ngModel)]="query" (ngModelChange)="filterTopics()" placeholder="Search topics" aria-label="Search topics" />

        <div *ngIf="loading()" class="loading">Loading topics...</div>
        <div *ngIf="error()" class="error-state">{{ error() }}</div>

        <div class="grid" *ngIf="!loading() && filtered().length > 0">
          <article class="card" *ngFor="let topic of filtered()">
            <h3><a [routerLink]="['/topics', topic.slug]">{{ topic.name }}</a></h3>
            <p>{{ topic.description }}</p>
            <div class="meta">
              <span>{{ topic.questionsCount }} questions</span>
              <span>{{ topic.blogsCount }} blogs</span>
            </div>
          </article>
        </div>

        <div *ngIf="!loading() && filtered().length === 0" class="empty-state">
          <p>No topics matched your search.</p>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 8% 0%, rgba(14, 165, 233, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1100px; margin: 0 auto; }
    .header-row p { margin: 6px 0 12px; color: var(--color-text-muted); }
    .search {
      width: 100%;
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 16px;
      background: #fff;
    }
    .search:focus {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12);
    }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; }
    .card {
      border: 1px solid var(--color-border);
      border-left: 4px solid #cbd5e1;
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 16px;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .card:hover {
      border-color: #93c5fd;
      border-left-color: var(--color-primary);
      box-shadow: 0 10px 18px rgba(15, 23, 42, 0.07);
    }
    .card h3 { margin: 0 0 8px; }
    .card p { color: var(--color-text-secondary); margin: 0 0 10px; }
    .meta { display: flex; gap: 12px; font-size: 13px; color: var(--color-text-muted); }
    @media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }
  `]
})
export class TopicsListPageComponent implements OnInit {
  loading = signal(true);
  error = signal<string | null>(null);
  topics = signal<Topic[]>([]);
  filtered = signal<Topic[]>([]);
  query = '';

  constructor(private topicsService: TopicsService) {}

  ngOnInit(): void {
    this.topicsService.getTopics().subscribe({
      next: data => {
        this.topics.set(data);
        this.filtered.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load topics.');
        this.loading.set(false);
      }
    });
  }

  filterTopics(): void {
    const q = this.query.trim().toLowerCase();
    if (!q) {
      this.filtered.set(this.topics());
      return;
    }

    this.filtered.set(this.topics().filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    ));
  }
}
