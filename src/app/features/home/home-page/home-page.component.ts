import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { QuestionsService } from '../../../core/services/questions.service';
import { BlogsService } from '../../../core/services/blogs.service';
import { TopicsService } from '../../../core/services/topics.service';
import { TagsService, TagWithCounts } from '../../../core/services/tags.service';
import { Question, BlogPost, Topic, Tag } from '../../../core/models';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="home-page">
      <!-- ═══ HERO ═══ -->
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-content">
            <span class="hero-kicker">🌐 Knowledge Network</span>
            <h1>Your Community,<br>Your Expertise</h1>
            <p class="hero-subtitle">Ask better questions, publish practical insights, and discover trusted answers — all in one place.</p>
            <div class="hero-actions">
              <button routerLink="/questions/ask" class="btn btn-primary btn-lg">Ask a Question</button>
              <button routerLink="/blogs/new" class="btn btn-secondary btn-lg">Write a Blog</button>
            </div>
            <div class="hero-stats">
              <div class="hero-stat">
                <span class="hero-stat-num">{{ latestQuestions().length }}+</span>
                <span class="hero-stat-label">Questions</span>
              </div>
              <div class="hero-stat">
                <span class="hero-stat-num">{{ latestBlogs().length }}+</span>
                <span class="hero-stat-label">Blogs</span>
              </div>
              <div class="hero-stat">
                <span class="hero-stat-num">{{ topics().length }}+</span>
                <span class="hero-stat-label">Topics</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="container">
        <!-- ═══ LATEST QUESTIONS ═══ -->
        <section class="content-section">
          <div class="section-header">
            <div class="section-title-group">
              <h2>Latest Questions</h2>
              <p class="section-subtitle">Recent discussions from the community</p>
            </div>
            <a routerLink="/questions" class="view-all-btn">View all <span class="arrow">→</span></a>
          </div>
          <div *ngIf="latestQuestions().length > 0; else emptyQuestions" class="questions-list">
            <div *ngFor="let q of latestQuestions().slice(0, 5)" class="question-card" [routerLink]="['/questions', q.id]">
              <div class="q-left">
                <div class="q-avatar">{{ q.author.displayName.charAt(0) }}</div>
              </div>
              <div class="q-body">
                <h3>
                  <a [routerLink]="['/questions', q.id]">{{ q.title }}</a>
                  <span *ngIf="q.isSolved" class="solved-badge">✓ Solved</span>
                </h3>
                <p class="q-desc">{{ q.body | slice:0:300 }}{{ q.body.length > 300 ? '…' : '' }}</p>
                <div class="q-footer">
                  <span class="q-author">{{ q.author.displayName }}</span>
                  <span class="q-dot">·</span>
                  <span class="q-date">{{ q.createdAt | date:'mediumDate' }}</span>
                  <div class="q-stats">
                    <span>💬 {{ q.answerCount }}</span>
                    <span>👁 {{ q.views }}</span>
                    <span>▲ {{ q.voteCount }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <ng-template #emptyQuestions>
            <div class="empty-state">
              <p>No questions yet. Be the first to ask!</p>
            </div>
          </ng-template>
        </section>

        <!-- ═══ LATEST BLOGS ═══ -->
        <section class="content-section">
          <div class="section-header">
            <div class="section-title-group">
              <h2>Latest Blogs</h2>
              <p class="section-subtitle">Insights and tutorials from experts</p>
            </div>
            <a routerLink="/blogs" class="view-all-btn">View all <span class="arrow">→</span></a>
          </div>
          <div *ngIf="latestBlogs().length > 0; else emptyBlogs" class="blogs-grid">
            <div *ngFor="let blog of latestBlogs().slice(0, 4)" class="blog-card" [routerLink]="['/blogs', blog.id]">
              <div class="blog-card-inner">
                <div class="blog-tag-row">
                  <span class="blog-type-badge">Blog</span>
                </div>
                <h3><a [routerLink]="['/blogs', blog.id]">{{ blog.title }}</a></h3>
                <p class="blog-summary">{{ blog.summary }}</p>
                <div class="blog-footer">
                  <div class="blog-author">
                    <span class="blog-avatar">{{ blog.author.displayName.charAt(0) }}</span>
                    <span>{{ blog.author.displayName }}</span>
                  </div>
                  <div class="blog-stats">
                    <span>♥ {{ blog.likeCount }}</span>
                    <span>💬 {{ blog.commentCount }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <ng-template #emptyBlogs>
            <div class="empty-state">
              <p>No blogs yet. Start sharing your knowledge!</p>
            </div>
          </ng-template>
        </section>

        <!-- ═══ POPULAR TAGS ═══ -->
        <section class="content-section">
          <div class="section-header">
            <div class="section-title-group">
              <h2>Popular Tags</h2>
              <p class="section-subtitle">Browse by topic area</p>
            </div>
          </div>
          <div class="tags-container">
            <button *ngFor="let tag of topTags()" class="tag-pill" [routerLink]="['/tags', tag.slug]">
              {{ tag.name }}
              <span class="tag-count">{{ tag.totalCount }}</span>
            </button>
          </div>
        </section>

        <!-- ═══ TOPICS ═══ -->
        <section class="content-section">
          <div class="section-header">
            <div class="section-title-group">
              <h2>Topics to Explore</h2>
              <p class="section-subtitle">Discover focused knowledge areas</p>
            </div>
            <a routerLink="/topics" class="view-all-btn">View all <span class="arrow">→</span></a>
          </div>
          <div *ngIf="topics().length > 0" class="topics-grid">
            <div *ngFor="let topic of topics().slice(0, 4)" class="topic-card">
              <h3><a [routerLink]="['/topics', topic.slug]">{{ topic.name }}</a></h3>
              <p>{{ topic.description }}</p>
              <div class="topic-stats">
                <span>{{ topic.questionsCount }} questions</span>
                <span>{{ topic.blogsCount }} blogs</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .home-page { padding-bottom: 72px; }

    /* ══════════════════════════════════════
       HERO
       ══════════════════════════════════════ */
    .hero {
      background:
        radial-gradient(ellipse 90% 60% at 15% 50%, rgba(37, 99, 235, 0.13), transparent),
        radial-gradient(ellipse 70% 50% at 85% 20%, rgba(99, 102, 241, 0.09), transparent),
        radial-gradient(ellipse 50% 60% at 50% 90%, rgba(14, 165, 233, 0.06), transparent),
        linear-gradient(175deg, #eef3ff 0%, #f6f8fc 50%, #f8fafc 100%);
      border-bottom: 1px solid var(--color-border);
      position: relative;
      overflow: hidden;
    }

    .hero::before {
      content: '';
      position: absolute;
      top: -40%;
      right: -20%;
      width: 600px;
      height: 600px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(37, 99, 235, 0.04), transparent 70%);
      pointer-events: none;
    }

    .hero-inner {
      max-width: 1280px;
      margin: 0 auto;
      padding: 48px 32px 40px;
      position: relative;
    }

    .hero-content {
      max-width: 720px;
      margin: 0 auto;
      text-align: center;
    }

    .hero-kicker {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: white;
      border: 1px solid #c7d2fe;
      color: var(--color-primary);
      border-radius: var(--radius-pill);
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.03em;
      padding: 7px 18px;
      margin-bottom: 16px;
      box-shadow: 0 1px 4px rgba(37, 99, 235, 0.08);
    }

    .hero-content h1 {
      color: var(--color-text);
      font-size: 42px;
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.03em;
      margin: 0 0 12px;
    }

    .hero-subtitle {
      color: var(--color-text-secondary);
      font-size: 18px;
      line-height: 1.5;
      margin: 0 0 24px;
      max-width: 560px;
      margin-left: auto;
      margin-right: auto;
    }

    .hero-actions {
      display: flex;
      gap: 14px;
      justify-content: center;
      flex-wrap: wrap;
      margin-bottom: 28px;
    }

    .hero-actions .btn-lg {
      padding: 12px 28px;
      font-size: 15px;
      font-weight: 600;
      border-radius: var(--radius-md);
    }

    .hero-stats {
      display: flex;
      justify-content: center;
      gap: 36px;
    }

    .hero-stat {
      text-align: center;
    }

    .hero-stat-num {
      display: block;
      font-size: 22px;
      font-weight: 800;
      color: var(--color-primary);
      letter-spacing: -0.02em;
    }

    .hero-stat-label {
      display: block;
      font-size: 12px;
      color: var(--color-text-muted);
      font-weight: 500;
      margin-top: 1px;
    }

    /* ══════════════════════════════════════
       CONTAINER & SECTIONS
       ══════════════════════════════════════ */
    .container {
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 28px;
    }

    .content-section {
      margin-top: 56px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      gap: 16px;
    }

    .section-title-group h2 {
      margin: 0;
      font-size: 26px;
      font-weight: 800;
      color: var(--color-text);
      letter-spacing: -0.01em;
    }

    .section-subtitle {
      margin: 4px 0 0;
      font-size: 15px;
      color: var(--color-text-muted);
      font-weight: 400;
    }

    .view-all-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--color-primary);
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: var(--radius-md);
      background: var(--color-primary-light);
      transition: all 0.18s;
      white-space: nowrap;
      flex-shrink: 0;
      margin-top: 2px;

      .arrow { transition: transform 0.18s; }

      &:hover {
        background: #dbeafe;
        .arrow { transform: translateX(3px); }
      }
    }

    /* ══════════════════════════════════════
       QUESTION CARDS
       ══════════════════════════════════════ */
    .questions-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .question-card {
      display: flex;
      gap: 16px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: white;
      padding: 20px 24px;
      cursor: pointer;
      transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;

      &:hover {
        border-color: var(--color-border-hover);
        box-shadow: var(--shadow-md);
        transform: translateY(-1px);
      }
    }

    .q-left { flex-shrink: 0; padding-top: 2px; }

    .q-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #dbeafe, #c7d2fe);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 16px;
      color: var(--color-primary);
    }

    .q-body { flex: 1; min-width: 0; }

    .q-body h3 {
      margin: 0 0 6px;
      font-size: 18px;
      font-weight: 600;
      line-height: 1.35;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;

      a {
        color: var(--color-text);
        text-decoration: none;
        &:hover { color: var(--color-primary); }
      }
    }

    .solved-badge {
      display: inline-flex;
      align-items: center;
      font-size: 11px;
      font-weight: 700;
      color: var(--color-success);
      background: var(--color-success-bg);
      border: 1px solid #a7f3d0;
      padding: 2px 10px;
      border-radius: var(--radius-pill);
      letter-spacing: 0.02em;
    }

    .q-desc {
      margin: 0 0 10px;
      font-size: 14px;
      color: var(--color-text-muted);
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .q-footer {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: var(--color-text-soft);
      flex-wrap: wrap;
    }

    .q-author { font-weight: 600; color: var(--color-text-muted); }
    .q-dot { opacity: 0.4; }

    .q-stats {
      display: flex;
      gap: 12px;
      margin-left: auto;
      font-size: 13px;
      color: var(--color-text-muted);

      span { white-space: nowrap; }
    }

    /* ══════════════════════════════════════
       BLOG CARDS
       ══════════════════════════════════════ */
    .blogs-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }

    .blog-card {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: white;
      cursor: pointer;
      transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;
      overflow: hidden;

      &:hover {
        border-color: var(--color-border-hover);
        box-shadow: var(--shadow-md);
        transform: translateY(-1px);
      }
    }

    .blog-card-inner {
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .blog-tag-row { margin-bottom: 12px; }

    .blog-type-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #7c3aed;
      background: #f5f3ff;
      border: 1px solid #ddd6fe;
      padding: 3px 10px;
      border-radius: var(--radius-pill);
    }

    .blog-card h3 {
      margin: 0 0 10px;
      font-size: 18px;
      font-weight: 600;
      line-height: 1.35;

      a { color: var(--color-text); text-decoration: none; }
      a:hover { color: var(--color-primary); }
    }

    .blog-summary {
      font-size: 14px;
      color: var(--color-text-muted);
      line-height: 1.6;
      margin: 0 0 16px;
      flex: 1;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .blog-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
      color: var(--color-text-soft);
      border-top: 1px solid var(--color-border);
      padding-top: 14px;
      margin-top: auto;
    }

    .blog-author {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: var(--color-text-muted);
    }

    .blog-avatar {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: linear-gradient(135deg, #fde68a, #fbbf24);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: #92400e;
    }

    .blog-stats {
      display: flex;
      gap: 12px;
      font-size: 13px;
    }

    /* ══════════════════════════════════════
       TAGS
       ══════════════════════════════════════ */
    .tags-container {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .tag-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: white;
      color: var(--color-text-secondary);
      border: 1px solid var(--color-border);
      padding: 8px 16px;
      border-radius: var(--radius-pill);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.18s;

      &:hover {
        border-color: var(--color-primary);
        color: var(--color-primary);
        background: var(--color-primary-light);
      }

      .tag-count {
        font-size: 12px;
        font-weight: 700;
        color: var(--color-text-soft);
        background: var(--color-surface-muted);
        padding: 2px 8px;
        border-radius: var(--radius-pill);
      }
    }

    /* ══════════════════════════════════════
       TOPICS
       ══════════════════════════════════════ */
    .topics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 18px;
    }

    .topic-card {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: white;
      padding: 22px 24px;
      transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;

      &:hover {
        border-color: var(--color-border-hover);
        box-shadow: var(--shadow-md);
        transform: translateY(-1px);
      }

      h3 {
        font-size: 17px;
        font-weight: 600;
        margin: 0 0 8px;
        a { color: var(--color-text); text-decoration: none; }
        a:hover { color: var(--color-primary); }
      }

      p {
        font-size: 14px;
        color: var(--color-text-muted);
        margin: 0 0 14px;
        line-height: 1.55;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .topic-stats {
        font-size: 13px;
        color: var(--color-text-soft);
        display: flex;
        gap: 16px;
      }
    }

    /* ══════════════════════════════════════
       EMPTY STATE
       ══════════════════════════════════════ */
    .empty-state {
      text-align: center;
      padding: 48px 24px;
      background: var(--color-surface-muted);
      border-radius: var(--radius-lg);
      border: 1px dashed var(--color-border);
      color: var(--color-text-muted);
      font-size: 15px;
    }

    /* ══════════════════════════════════════
       RESPONSIVE
       ══════════════════════════════════════ */
    @media (max-width: 1024px) {
      .hero-content h1 { font-size: 42px; }
      .hero-subtitle { font-size: 18px; }
      .blogs-grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 768px) {
      .hero-inner { padding: 36px 20px 32px; }
      .hero-content h1 { font-size: 34px; }
      .hero-subtitle { font-size: 17px; }
      .hero-stats { gap: 28px; }
      .hero-stat-num { font-size: 22px; }

      .content-section { margin-top: 40px; }
      .section-title-group h2 { font-size: 22px; }
      .section-header { flex-direction: column; gap: 8px; }

      .question-card { flex-direction: column; gap: 12px; }
      .q-left { display: none; }
      .q-footer { flex-direction: column; align-items: flex-start; gap: 4px; }
      .q-stats { margin-left: 0; }

      .blogs-grid { grid-template-columns: 1fr; }
      .topics-grid { grid-template-columns: 1fr; }
    }

    @media (max-width: 480px) {
      .hero-inner { padding: 28px 16px 24px; }
      .hero-content h1 { font-size: 28px; }
      .hero-subtitle { font-size: 16px; }
      .hero-actions { flex-direction: column; align-items: stretch; }
      .hero-actions .btn-lg { text-align: center; }
      .hero-stats { gap: 20px; }
      .hero-stat-num { font-size: 20px; }
    }
  `]
})
export class HomePageComponent implements OnInit {
  latestQuestions = signal<Question[]>([]);
  latestBlogs = signal<BlogPost[]>([]);
  topTags = signal<TagWithCounts[]>([]);
  topics = signal<Topic[]>([]);

  constructor(
    private questionsService: QuestionsService,
    private blogsService: BlogsService,
    private tagsService: TagsService,
    private topicsService: TopicsService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    this.topicsService.getHomeFeed().subscribe({
      next: data => {
        this.latestQuestions.set(data.latestQuestions);
        this.latestBlogs.set(data.latestBlogs);
        this.topTags.set(data.topTags.filter(t => t.totalCount > 0).slice(0, 10));
        this.topics.set(data.topics);
      },
      error: () => {
        this.questionsService.getQuestions().subscribe(questions => {
          this.latestQuestions.set(questions);
        });

        this.blogsService.getBlogs({ status: 'published' }).subscribe(blogs => {
          this.latestBlogs.set(blogs);
        });

        this.tagsService.getTagsWithCounts().subscribe(tags => {
          this.topTags.set(tags.filter(t => t.totalCount > 0).slice(0, 10));
        });

        this.topicsService.getTopics().subscribe(topics => {
          this.topics.set(topics);
        });
      }
    });
  }
}
