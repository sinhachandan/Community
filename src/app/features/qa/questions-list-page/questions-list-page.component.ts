import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { QuestionsService } from '../../../core/services/questions.service';
import { Question, QuestionFilters } from '../../../core/models';

@Component({
  selector: 'app-questions-list-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="questions-list-page">
      <div class="container">
        <div class="page-header">
          <h1>Questions</h1>
          <a routerLink="/questions/ask" class="btn btn-primary">Ask Question</a>
        </div>

        <!-- Active Tag Filter -->
        <div *ngIf="activeTag" class="active-filter">
          <span>Filtered by tag:</span>
          <span class="filter-tag">{{ activeTag }}</span>
          <button class="clear-filter" (click)="clearTagFilter()">✕ Clear</button>
        </div>

        <!-- Filters & Sort -->
        <div class="filters-bar">
          <div class="sort-buttons">
            <button
              *ngFor="let sort of sortOptions"
              [class.active]="currentSort === sort.value"
              (click)="changSort(sort.value)"
              class="sort-btn"
            >
              {{ sort.label }}
            </button>
          </div>
        </div>

        <!-- Questions List -->
        <div *ngIf="isLoading()" class="loading-state">
          <div class="loading-skeleton" style="height: 80px; margin-bottom: 16px;"></div>
          <div class="loading-skeleton" style="height: 80px; margin-bottom: 16px;"></div>
        </div>

        <div *ngIf="!isLoading() && questions().length > 0" class="questions-list">
          <div *ngFor="let q of questions()" class="question-item">
            <div class="question-stats">
              <div class="stat">
                <span class="number">{{ q.answerCount }}</span>
                <span class="label">answers</span>
              </div>
              <div class="stat" [class.solved]="q.isSolved">
                <span class="number">{{ q.voteCount }}</span>
                <span class="label">votes</span>
              </div>
              <div class="stat">
                <span class="number">{{ q.views }}</span>
                <span class="label">views</span>
              </div>
            </div>

            <div class="question-content">
              <h3><a [routerLink]="['/questions', q.id]">{{ q.title }}</a></h3>
              <p class="question-desc">{{ q.body | slice:0:300 }}{{ q.body.length > 300 ? '…' : '' }}</p>
              <div class="question-meta">
                <span class="author">{{ q.author.displayName }}</span>
                <span class="date">{{ q.createdAt | date:'short' }}</span>
              </div>
              <div class="tags">
                <a *ngFor="let tag of q.tags" class="tag" [routerLink]="['/tags', tag.slug]">{{ tag.name }}</a>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="!isLoading() && questions().length === 0" class="empty-state">
          <p>No questions found</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .questions-list-page {
      padding: 26px 20px 34px;
      background:
        radial-gradient(circle at 85% 0%, rgba(14, 116, 144, 0.08), transparent 28%),
        var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }

    .container {
      max-width: 1080px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;

      h1 {
        margin: 0;
      }

      @media (max-width: 768px) {
        gap: 12px;
        flex-direction: column-reverse;
        align-items: stretch;

        .btn {
          width: 100%;
        }
      }
    }

    .active-filter {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 16px;
      margin-bottom: 14px;
      background: var(--primary-light, #eff6ff);
      border: 1px solid var(--primary, #2563eb);
      border-radius: var(--radius-md, 8px);
      font-size: 14px;
      color: var(--text-primary, #1e293b);

      .filter-tag {
        font-weight: 600;
        color: var(--primary, #2563eb);
        background: white;
        padding: 2px 10px;
        border-radius: var(--radius-sm, 4px);
        border: 1px solid var(--primary, #2563eb);
      }

      .clear-filter {
        margin-left: auto;
        background: none;
        border: none;
        color: var(--text-muted, #64748b);
        cursor: pointer;
        font-size: 13px;
        padding: 2px 8px;
        border-radius: var(--radius-sm, 4px);

        &:hover {
          color: var(--danger, #dc2626);
          background: rgba(220, 38, 38, 0.08);
        }
      }
    }

    .filters-bar {
      margin-bottom: 14px;

      .sort-buttons {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
    }

    .sort-btn {
      padding: 10px 16px;
      background: #fff;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-pill);
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.2s;

      &:hover {
        border-color: #93c5fd;
      }

      &.active {
        background: var(--color-primary);
        color: white;
        border-color: var(--color-primary);
      }
    }

    .questions-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .question-item {
      background: white;
      border: 1px solid var(--color-border);
      border-left: 4px solid #cbd5e1;
      border-radius: var(--radius-lg);
      padding: 18px 22px;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        border-color: #93c5fd;
        border-left-color: var(--color-primary);
        box-shadow: var(--shadow-md);
      }
    }

    .question-stats {
      display: flex;
      gap: 10px;
      flex-shrink: 0;
      align-self: flex-start;
      padding-right: 12px;
      border-right: 1px solid var(--color-border);

      @media (max-width: 768px) {
        gap: 12px;
        padding-right: 12px;
      }
    }

    .stat {
      text-align: center;
      min-width: 54px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: var(--color-surface-muted);
      padding: 10px 12px;

      .number {
        display: block;
        font-size: 16px;
        font-weight: 600;
        color: var(--color-text);
      }

      .label {
        display: block;
        font-size: 10px;
        color: var(--color-text-muted);
        text-transform: uppercase;
      }

      &.solved .number {
        color: var(--color-success);
      }
    }

    .question-content {
      flex: 1;
      min-width: 0;
    }

    h3 {
      margin: 0 0 4px 0;
      font-size: var(--text-lg);

      a {
        color: inherit;
        text-decoration: none;

        &:hover {
          color: var(--color-primary);
        }
      }
    }

    .question-desc {
      margin: 0 0 8px 0;
      font-size: 14px;
      color: var(--color-text-muted);
      line-height: 1.55;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .question-meta {
      font-size: 13px;
      color: var(--color-text-muted);
      margin-bottom: 8px;

      .author,
      .date {
        margin-right: 12px;
      }
    }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      .tag {
        background: #eef2ff;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        color: var(--color-primary);
        text-decoration: none;
        transition: background 0.15s;
      }
      .tag:hover {
        background: #dbeafe;
      }
    }

    @media (max-width: 768px) {
      .question-item {
        flex-direction: column;
        gap: 12px;
      }

      .question-stats {
        flex-direction: row;
        border-right: none;
        border-bottom: 1px solid #e0e0e0;
        padding-right: 0;
        padding-bottom: 12px;
      }
    }
  `]
})
export class QuestionsListPageComponent implements OnInit {
  questions = signal<Question[]>([]);
  isLoading = signal(true);
  currentSort: string = 'latest';
  activeTag: string | null = null;

  sortOptions = [
    { label: 'Latest', value: 'latest' },
    { label: 'Most Voted', value: 'mostVoted' },
    { label: 'Unanswered', value: 'unanswered' }
  ];

  constructor(
    private questionsService: QuestionsService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.activeTag = params['tags'] || null;
      this.loadQuestions();
    });
  }

  changSort(sort: string): void {
    this.currentSort = sort;
    this.loadQuestions();
  }

  clearTagFilter(): void {
    this.activeTag = null;
    this.loadQuestions();
  }

  private loadQuestions(): void {
    this.isLoading.set(true);
    const filters: QuestionFilters = { sortBy: this.currentSort as any };

    if (this.activeTag) {
      filters.tags = [this.activeTag];
    }

    this.questionsService.getQuestions(filters).subscribe(
      questions => {
        this.questions.set(questions);
        this.isLoading.set(false);
      },
      error => {
        console.error('Error loading questions:', error);
        this.isLoading.set(false);
      }
    );
  }
}
