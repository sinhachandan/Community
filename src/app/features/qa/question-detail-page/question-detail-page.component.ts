import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { QuestionsService } from '../../../core/services/questions.service';
import { Question } from '../../../core/models';

@Component({
  selector: 'app-question-detail-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="question-detail-page">
      <div class="container">
        <div *ngIf="isLoading()" class="loading-state">
          <div class="loading-skeleton" style="height: 40px; margin-bottom: 16px;"></div>
          <div class="loading-skeleton" style="height: 100px; margin-bottom: 16px;"></div>
        </div>

        <div *ngIf="!isLoading() && question(); else notFound" class="question-detail">
          <div class="question-header">
            <h1>{{ question()!.title }}</h1>
            <div class="question-status" *ngIf="question()!.isSolved">
              <span class="badge success">✓ Solved</span>
            </div>
          </div>

          <div class="question-info">
            <span>Asked by {{ question()!.author.displayName }}</span>
            <span>{{ question()!.createdAt | date:'medium' }}</span>
            <span>{{ question()!.views }} views</span>
          </div>

          <div class="question-body">
            {{ question()!.body }}
          </div>

          <div class="question-footer">
            <div class="tags">
              <a *ngFor="let tag of question()!.tags" class="tag" [routerLink]="['/tags', tag.slug]">
                {{ tag.name }}
              </a>
            </div>
            <div class="voting">
              <button class="vote-btn" (click)="voteUp()">👍</button>
              <span>{{ question()!.voteCount }}</span>
              <button class="vote-btn" (click)="voteDown()">👎</button>
            </div>
          </div>

          <!-- Answers Section -->
          <div class="answers-section" *ngIf="answers().length > 0">
            <h2>{{ answers().length }} {{ answers().length === 1 ? 'Answer' : 'Answers' }}</h2>
            <div class="answer-item" *ngFor="let answer of answers()" [class.accepted]="answer.isAccepted">
              <div class="answer-header">
                <div class="answer-accepted-bar" *ngIf="answer.isAccepted">
                  <span class="badge success">✓ Accepted Answer</span>
                </div>
                <button
                  *ngIf="!answer.isAccepted && isQuestionAuthor()"
                  class="accept-btn"
                  (click)="acceptAnswer(answer.id)">
                  ✓ Accept as Answer
                </button>
                <button
                  *ngIf="answer.isAccepted && isQuestionAuthor()"
                  class="unaccept-btn"
                  (click)="unacceptAnswer()">
                  ✗ Unaccept
                </button>
              </div>
              <div class="answer-content">{{ answer.body }}</div>
              <div class="answer-info">
                <span>{{ answer.author.displayName }}</span>
                <span class="answer-date">{{ answer.createdAt | date:'mediumDate' }}</span>
              </div>
            </div>
          </div>
        </div>

        <ng-template #notFound>
          <div class="empty-state">
            <p>Question not found</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .question-detail-page {
      padding: 24px 20px 32px;
      background:
        radial-gradient(circle at 12% 0%, rgba(56, 189, 248, 0.08), transparent 28%),
        var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }

    .container {
      max-width: 900px;
      margin: 0 auto;
    }

    .question-detail {
      background: white;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 24px;
    }

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
      gap: 16px;

      h1 {
        margin: 0;
        flex: 1;
      }
    }

    .question-info {
      font-size: 14px;
      color: var(--color-text-muted);
      margin-bottom: 16px;
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }

    .question-body {
      color: #334155;
      line-height: 1.6;
      margin-bottom: 20px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--color-border);
    }

    .question-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;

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

      .voting {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-pill);
        background: var(--color-surface-muted);
        padding: 4px 8px;

        .vote-btn {
          background: #fff;
          border: 1px solid var(--color-border);
          border-radius: 8px;
          width: 30px;
          height: 30px;
          cursor: pointer;
          font-size: 14px;

          &:hover {
            border-color: #93c5fd;
          }
        }
      }
    }

    .answers-section {
      margin-top: 40px;
      padding-top: 24px;
      border-top: 1px solid var(--color-border);

      h2 {
        margin-bottom: 16px;
      }
    }

    .answer-item {
      background: var(--color-surface-muted);
      border: 1px solid var(--color-border);
      padding: 16px;
      border-radius: var(--radius-lg);
      margin-bottom: 12px;

      &.accepted {
        border-color: #a7f3d0;
        background: #f0fdf4;
      }

      .answer-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }

      .answer-accepted-bar .badge {
        font-size: 13px;
        padding: 4px 12px;
      }

      .answer-content {
        margin-bottom: 12px;
        color: #334155;
        line-height: 1.6;
      }

      .answer-info {
        font-size: 13px;
        color: var(--color-text-muted);
        display: flex;
        gap: 12px;
        align-items: center;
      }
    }

    .accept-btn {
      padding: 6px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--color-success);
      background: var(--color-success-bg);
      border: 1px solid #a7f3d0;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.18s;

      &:hover {
        background: #d1fae5;
        border-color: var(--color-success);
      }
    }

    .unaccept-btn {
      padding: 6px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--color-text-muted);
      background: white;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all 0.18s;

      &:hover {
        background: var(--color-danger-bg);
        color: var(--color-danger);
        border-color: var(--color-danger);
      }
    }

    @media (max-width: 768px) {
      .question-detail-page {
        padding: 18px 14px 24px;
      }

      .question-detail {
        padding: 16px;
      }

      .question-footer {
        gap: 12px;
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `]
})
export class QuestionDetailPageComponent implements OnInit {
  question = signal<Question | null>(null);
  answers = signal<any[]>([]);
  isLoading = signal(true);

  constructor(
    private route: ActivatedRoute,
    private questionsService: QuestionsService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadQuestion(id);
    }
  }

  loadQuestion(id: string): void {
    this.questionsService.getQuestionById(id).subscribe(
      question => {
        this.question.set(question);
        this.questionsService.getAnswers(id).subscribe(answers => {
          this.answers.set(answers);
          this.isLoading.set(false);
        });
      },
      error => {
        console.error('Error loading question:', error);
        this.isLoading.set(false);
      }
    );
  }

  voteUp(): void {
    const q = this.question();
    if (q) {
      this.questionsService.voteQuestion(q.id, 'up').subscribe(updated => {
        this.question.set(updated);
      });
    }
  }

  voteDown(): void {
    const q = this.question();
    if (q) {
      this.questionsService.voteQuestion(q.id, 'down').subscribe(updated => {
        this.question.set(updated);
      });
    }
  }

  isQuestionAuthor(): boolean {
    // In a real app, compare with the logged-in user's ID
    // For mock purposes, always allow (simulates being the question author)
    return true;
  }

  acceptAnswer(answerId: string): void {
    const q = this.question();
    if (q) {
      this.questionsService.acceptAnswer(q.id, answerId).subscribe(updated => {
        this.question.set(updated);
        // Reload answers to reflect updated isAccepted flags
        this.questionsService.getAnswers(q.id).subscribe(answers => {
          this.answers.set(answers);
        });
      });
    }
  }

  unacceptAnswer(): void {
    const q = this.question();
    if (q) {
      this.questionsService.unacceptAnswer(q.id).subscribe(updated => {
        this.question.set(updated);
        this.questionsService.getAnswers(q.id).subscribe(answers => {
          this.answers.set(answers);
        });
      });
    }
  }
}
