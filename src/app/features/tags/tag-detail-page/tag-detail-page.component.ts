import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TagsService, TagWithCounts } from '../../../core/services/tags.service';
import { Question, BlogPost } from '../../../core/models';

type TabType = 'all' | 'questions' | 'blogs';

@Component({
  selector: 'app-tag-detail-page',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  template: `
    <section class="page">
      <div class="container" *ngIf="!loading(); else loadingTpl">
        <div *ngIf="error()" class="error-state">
          <h2>Tag not found</h2>
          <p>{{ error() }}</p>
          <a routerLink="/tags" class="btn btn-primary">Browse All Tags</a>
        </div>

        <ng-container *ngIf="tag() as t">
          <!-- TAG HEADER -->
          <header class="tag-header">
            <div class="tag-name-row">
              <span class="tag-badge">#</span>
              <h1>{{ t.name }}</h1>
            </div>
            <p *ngIf="t.description" class="tag-desc">{{ t.description }}</p>
            <div class="tag-stats">
              <div class="stat-item">
                <span class="stat-num">{{ t.questionCount }}</span>
                <span class="stat-label">Questions</span>
              </div>
              <div class="stat-item">
                <span class="stat-num">{{ t.blogCount }}</span>
                <span class="stat-label">Blogs</span>
              </div>
              <div class="stat-item total">
                <span class="stat-num">{{ t.totalCount }}</span>
                <span class="stat-label">Total</span>
              </div>
            </div>
          </header>

          <!-- TABS -->
          <div class="tabs-bar">
            <button class="tab" [class.active]="activeTab() === 'all'" (click)="setTab('all')">
              All <span class="tab-count">{{ t.totalCount }}</span>
            </button>
            <button class="tab" [class.active]="activeTab() === 'questions'" (click)="setTab('questions')">
              Questions <span class="tab-count">{{ t.questionCount }}</span>
            </button>
            <button class="tab" [class.active]="activeTab() === 'blogs'" (click)="setTab('blogs')">
              Blogs <span class="tab-count">{{ t.blogCount }}</span>
            </button>
          </div>

          <!-- CONTENT -->
          <div class="content-list">
            <!-- QUESTIONS -->
            <ng-container *ngIf="activeTab() === 'all' || activeTab() === 'questions'">
              <article class="content-card question-card" *ngFor="let q of questions()">
                <div class="card-type-badge question-badge">Question</div>
                <div class="card-body">
                  <h3><a [routerLink]="['/questions', q.id]">{{ q.title }}</a></h3>
                  <p class="excerpt">{{ q.body | slice:0:200 }}{{ q.body.length > 200 ? '…' : '' }}</p>
                  <div class="card-footer">
                    <div class="card-author">
                      <span class="author-name">{{ q.author.displayName }}</span>
                      <span class="date">{{ q.createdAt | date:'mediumDate' }}</span>
                    </div>
                    <div class="card-stats">
                      <span class="stat" *ngIf="q.isSolved" title="Solved">✓ Solved</span>
                      <span class="stat" title="Answers">💬 {{ q.answerCount }}</span>
                      <span class="stat" title="Views">👁 {{ q.views }}</span>
                      <span class="stat" title="Votes">▲ {{ q.voteCount }}</span>
                    </div>
                  </div>
                </div>
              </article>
            </ng-container>

            <!-- BLOGS -->
            <ng-container *ngIf="activeTab() === 'all' || activeTab() === 'blogs'">
              <article class="content-card blog-card" *ngFor="let b of blogs()">
                <div class="card-type-badge blog-badge">Blog</div>
                <div class="card-body">
                  <h3><a [routerLink]="['/blogs', b.id]">{{ b.title }}</a></h3>
                  <p class="excerpt">{{ b.summary | slice:0:200 }}{{ b.summary.length > 200 ? '…' : '' }}</p>
                  <div class="card-footer">
                    <div class="card-author">
                      <span class="author-name">{{ b.author.displayName }}</span>
                      <span class="date">{{ b.createdAt | date:'mediumDate' }}</span>
                    </div>
                    <div class="card-stats">
                      <span class="stat" title="Likes">❤ {{ b.likeCount }}</span>
                      <span class="stat" title="Comments">💬 {{ b.commentCount }}</span>
                    </div>
                  </div>
                </div>
              </article>
            </ng-container>

            <!-- EMPTY STATE -->
            <div *ngIf="visibleCount() === 0" class="empty-state">
              <p *ngIf="activeTab() === 'questions'">No questions tagged with <strong>{{ t.name }}</strong> yet.</p>
              <p *ngIf="activeTab() === 'blogs'">No blogs tagged with <strong>{{ t.name }}</strong> yet.</p>
              <p *ngIf="activeTab() === 'all'">No content tagged with <strong>{{ t.name }}</strong> yet.</p>
            </div>
          </div>
        </ng-container>
      </div>

      <ng-template #loadingTpl>
        <div class="container">
          <div class="skeleton-header"></div>
          <div class="skeleton-tabs"></div>
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
        </div>
      </ng-template>
    </section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 48px;
      background: radial-gradient(circle at 88% 0%, rgba(37, 99, 235, 0.06), transparent 30%), var(--color-surface-muted, #f8fafc);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 960px; margin: 0 auto; }

    /* ─── Header ─── */
    .tag-header {
      background: #fff;
      border: 1px solid var(--color-border, #e2e8f0);
      border-radius: var(--radius-lg, 10px);
      padding: 28px 32px;
      margin-bottom: 20px;
    }
    .tag-name-row { display: flex; align-items: center; gap: 10px; }
    .tag-badge {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: 10px;
      background: var(--color-primary, #2563eb); color: #fff;
      font-size: 22px; font-weight: 700;
    }
    .tag-header h1 { margin: 0; font-size: 28px; color: var(--color-text-primary, #1e293b); }
    .tag-desc { color: var(--color-text-secondary, #475569); margin: 10px 0 0; font-size: 15px; }
    .tag-stats {
      display: flex; gap: 24px; margin-top: 18px;
      padding-top: 16px; border-top: 1px solid var(--color-border, #e2e8f0);
    }
    .stat-item { display: flex; flex-direction: column; align-items: center; }
    .stat-num { font-size: 22px; font-weight: 700; color: var(--color-text-primary, #1e293b); }
    .stat-label { font-size: 12px; color: var(--color-text-muted, #64748b); text-transform: uppercase; letter-spacing: 0.5px; }
    .stat-item.total .stat-num { color: var(--color-primary, #2563eb); }

    /* ─── Tabs ─── */
    .tabs-bar {
      display: flex; gap: 4px;
      background: #fff;
      border: 1px solid var(--color-border, #e2e8f0);
      border-radius: var(--radius-md, 8px);
      padding: 4px;
      margin-bottom: 20px;
    }
    .tab {
      flex: 1; padding: 10px 16px;
      border: none; background: transparent;
      border-radius: var(--radius-sm, 4px);
      cursor: pointer; font-weight: 500; font-size: 14px;
      color: var(--color-text-secondary, #475569);
      transition: all 0.2s;
    }
    .tab:hover { background: var(--color-surface-muted, #f1f5f9); }
    .tab.active {
      background: var(--color-primary, #2563eb); color: #fff;
      box-shadow: 0 2px 4px rgba(37, 99, 235, 0.25);
    }
    .tab.active .tab-count { background: rgba(255,255,255,0.25); color: #fff; }
    .tab-count {
      display: inline-block; font-size: 11px; font-weight: 600;
      background: var(--color-surface-muted, #f1f5f9);
      color: var(--color-text-muted, #64748b);
      padding: 1px 7px; border-radius: 10px; margin-left: 6px;
    }

    /* ─── Content Cards ─── */
    .content-card {
      display: flex; gap: 0;
      background: #fff;
      border: 1px solid var(--color-border, #e2e8f0);
      border-radius: var(--radius-lg, 10px);
      margin-bottom: 12px;
      overflow: hidden;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .content-card:hover {
      border-color: #93c5fd;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
    }
    .card-type-badge {
      writing-mode: vertical-lr; text-orientation: mixed;
      display: flex; align-items: center; justify-content: center;
      padding: 12px 10px;
      font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;
      min-width: 38px;
    }
    .question-badge {
      background: linear-gradient(180deg, #2563eb, #1d4ed8);
      color: #fff;
    }
    .blog-badge {
      background: linear-gradient(180deg, #7c3aed, #6d28d9);
      color: #fff;
    }
    .card-body {
      flex: 1; padding: 18px 22px;
      min-width: 0;
    }
    .card-body h3 { margin: 0 0 6px; font-size: 16px; line-height: 1.4; }
    .card-body h3 a {
      color: var(--color-text-primary, #1e293b);
      text-decoration: none;
    }
    .card-body h3 a:hover { color: var(--color-primary, #2563eb); }
    .excerpt {
      color: var(--color-text-secondary, #475569);
      font-size: 14px; line-height: 1.5; margin: 0 0 12px;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .card-footer {
      display: flex; justify-content: space-between; align-items: center;
      flex-wrap: wrap; gap: 8px;
    }
    .card-author { display: flex; gap: 8px; align-items: center; font-size: 13px; }
    .author-name { font-weight: 500; color: var(--color-text-primary, #1e293b); }
    .date { color: var(--color-text-muted, #64748b); }
    .card-stats { display: flex; gap: 12px; font-size: 13px; color: var(--color-text-muted, #64748b); }
    .card-stats .stat[title="Solved"] { color: #16a34a; font-weight: 600; }

    /* ─── States ─── */
    .error-state {
      text-align: center; padding: 48px 24px;
      background: #fff; border-radius: var(--radius-lg, 10px);
      border: 1px solid var(--color-border, #e2e8f0);
    }
    .error-state h2 { margin: 0 0 8px; }
    .error-state p { color: var(--color-text-muted, #64748b); margin-bottom: 16px; }
    .empty-state {
      text-align: center; padding: 40px 24px;
      color: var(--color-text-muted, #64748b);
      background: #fff; border-radius: var(--radius-lg, 10px);
      border: 1px dashed var(--color-border, #e2e8f0);
    }
    .skeleton-header {
      height: 140px; border-radius: 10px;
      background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
      background-size: 200% 100%; animation: shimmer 1.5s infinite;
      margin-bottom: 20px;
    }
    .skeleton-tabs {
      height: 48px; border-radius: 8px;
      background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
      background-size: 200% 100%; animation: shimmer 1.5s infinite;
      margin-bottom: 20px;
    }
    .skeleton-card {
      height: 100px; border-radius: 10px;
      background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
      background-size: 200% 100%; animation: shimmer 1.5s infinite;
      margin-bottom: 12px;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    /* ─── Responsive ─── */
    @media (max-width: 768px) {
      .tag-header { padding: 20px 18px; }
      .tag-header h1 { font-size: 22px; }
      .tag-stats { gap: 16px; }
      .stat-num { font-size: 18px; }
      .card-body { padding: 14px 16px; }
      .card-footer { flex-direction: column; align-items: flex-start; }
    }
    @media (max-width: 480px) {
      .card-type-badge { writing-mode: horizontal-tb; min-width: auto; padding: 6px 12px; }
      .content-card { flex-direction: column; }
      .tabs-bar { flex-direction: column; }
      .tab { text-align: center; }
    }
  `]
})
export class TagDetailPageComponent implements OnInit {
  loading = signal(true);
  error = signal<string | null>(null);
  tag = signal<TagWithCounts | null>(null);
  questions = signal<Question[]>([]);
  blogs = signal<BlogPost[]>([]);
  activeTab = signal<TabType>('all');

  visibleCount = computed(() => {
    const tab = this.activeTab();
    if (tab === 'questions') return this.questions().length;
    if (tab === 'blogs') return this.blogs().length;
    return this.questions().length + this.blogs().length;
  });

  constructor(
    private route: ActivatedRoute,
    private tagsService: TagsService
  ) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      this.error.set('Tag not found.');
      this.loading.set(false);
      return;
    }

    this.tagsService.getTagBySlug(slug).subscribe({
      next: tag => {
        this.tag.set(tag);
        this.loadContent(slug);
      },
      error: () => {
        this.error.set('The requested tag does not exist.');
        this.loading.set(false);
      }
    });
  }

  setTab(tab: TabType): void {
    this.activeTab.set(tab);
  }

  private loadContent(slug: string): void {
    this.tagsService.getQuestionsByTag(slug).subscribe({
      next: questions => {
        this.questions.set(questions);
        this.tagsService.getBlogsByTag(slug).subscribe({
          next: blogs => {
            this.blogs.set(blogs);
            this.loading.set(false);
          },
          error: () => {
            this.blogs.set([]);
            this.loading.set(false);
          }
        });
      },
      error: () => {
        this.questions.set([]);
        this.loading.set(false);
      }
    });
  }
}
