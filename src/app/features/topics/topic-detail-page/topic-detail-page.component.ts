import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TopicsService } from '../../../core/services/topics.service';
import { QuestionsService } from '../../../core/services/questions.service';
import { BlogsService } from '../../../core/services/blogs.service';
import { Topic, Question, BlogPost } from '../../../core/models';

@Component({
  selector: 'app-topic-detail-page',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  template: `
    <section class="page">
      <div class="container" *ngIf="!loading(); else loadingTpl">
        <div *ngIf="error()" class="error-state">{{ error() }}</div>

        <ng-container *ngIf="topic() as t">
          <header class="header">
            <h1>{{ t.name }}</h1>
            <p>{{ t.description }}</p>
            <div class="meta">
              <span>{{ relatedQuestions().length }} related questions</span>
              <span>{{ relatedBlogs().length }} related blogs</span>
            </div>
          </header>

          <section class="section">
            <h2>Related Questions</h2>
            <div *ngIf="relatedQuestions().length === 0" class="empty-state"><p>No related questions found.</p></div>
            <article class="card" *ngFor="let q of relatedQuestions()">
              <h3><a [routerLink]="['/questions', q.id]">{{ q.title }}</a></h3>
              <p class="excerpt">{{ q.body }}</p>
              <div class="meta"><span>{{ q.author.displayName }}</span><span>{{ q.createdAt | date:'mediumDate' }}</span></div>
            </article>
          </section>

          <section class="section">
            <h2>Related Blogs</h2>
            <div *ngIf="relatedBlogs().length === 0" class="empty-state"><p>No related blogs found.</p></div>
            <article class="card" *ngFor="let b of relatedBlogs()">
              <h3><a [routerLink]="['/blogs', b.id]">{{ b.title }}</a></h3>
              <p class="excerpt">{{ b.summary }}</p>
              <div class="meta"><span>{{ b.author.displayName }}</span><span>{{ b.createdAt | date:'mediumDate' }}</span></div>
            </article>
          </section>
        </ng-container>
      </div>

      <ng-template #loadingTpl>
        <div class="container"><p>Loading topic...</p></div>
      </ng-template>
    </section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 88% 0%, rgba(59, 130, 246, 0.08), transparent 30%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1080px; margin: 0 auto; }
    .header {
      background: #fff;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 16px;
    }
    .header p { color: var(--color-text-secondary); margin-top: 6px; }
    .section { margin-top: 22px; }
    .card {
      border: 1px solid var(--color-border);
      border-left: 4px solid #cbd5e1;
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 18px 22px;
      margin-bottom: 10px;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .card:hover {
      border-color: #93c5fd;
      border-left-color: var(--color-primary);
      box-shadow: 0 10px 18px rgba(15, 23, 42, 0.07);
    }
    .excerpt { color: var(--color-text-secondary); margin: 8px 0; }
    .meta { display: flex; gap: 12px; color: var(--color-text-muted); font-size: 13px; }
  `]
})
export class TopicDetailPageComponent implements OnInit {
  loading = signal(true);
  error = signal<string | null>(null);
  topic = signal<Topic | null>(null);
  relatedQuestions = signal<Question[]>([]);
  relatedBlogs = signal<BlogPost[]>([]);

  constructor(
    private route: ActivatedRoute,
    private topicsService: TopicsService,
    private questionsService: QuestionsService,
    private blogsService: BlogsService
  ) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      this.error.set('Topic not found.');
      this.loading.set(false);
      return;
    }

    this.topicsService.getTopicBySlug(slug).subscribe({
      next: topic => {
        this.topic.set(topic);
        this.loadRelated(topic);
      },
      error: () => {
        this.error.set('Topic not found.');
        this.loading.set(false);
      }
    });
  }

  private loadRelated(topic: Topic): void {
    this.questionsService.getQuestions().subscribe({
      next: questions => {
        const relatedQ = questions.filter(q => q.tags.some(tag => topic.tagIds.includes(tag.id))).slice(0, 8);
        this.relatedQuestions.set(relatedQ);

        this.blogsService.getBlogs({ status: 'published' }).subscribe({
          next: blogs => {
            const relatedB = blogs.filter(b => b.tags.some(tag => topic.tagIds.includes(tag.id))).slice(0, 8);
            this.relatedBlogs.set(relatedB);
            this.loading.set(false);
          },
          error: () => {
            this.relatedBlogs.set([]);
            this.loading.set(false);
          }
        });
      },
      error: () => {
        this.relatedQuestions.set([]);
        this.loading.set(false);
      }
    });
  }
}
