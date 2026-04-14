import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BlogsService } from '../../../core/services/blogs.service';
import { BlogPost, Comment } from '../../../core/models';
import { LikeButtonComponent } from '../components/like-button.component';
import { PublishStatusBadgeComponent } from '../components/publish-status-badge.component';

@Component({
  selector: 'app-blog-detail-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, DatePipe, LikeButtonComponent, PublishStatusBadgeComponent],
  template: `
    <section class="page">
      <div class="container">
        <div *ngIf="loading()">Loading blog...</div>
        <div *ngIf="error()" class="error-state">{{ error() }}</div>

        <article *ngIf="blog() as b" class="detail">
          <header>
            <div class="title-row">
              <h1>{{ b.title }}</h1>
              <app-publish-status-badge [status]="b.status"></app-publish-status-badge>
            </div>
            <p class="summary">{{ b.summary }}</p>
            <div class="meta">
              <span>{{ b.author.displayName }}</span>
              <span>{{ b.createdAt | date:'medium' }}</span>
              <span>{{ b.viewCount }} views</span>
            </div>
          </header>

          <div class="body">{{ b.body }}</div>

          <footer class="footer-row">
            <div class="tags"><a class="tag" *ngFor="let t of b.tags" [routerLink]="['/tags', t.slug]">{{ t.name }}</a></div>
            <app-like-button [liked]="!!b.currentUserLiked" [count]="b.likeCount" (clicked)="toggleLike()"></app-like-button>
          </footer>

          <section class="comments">
            <h2>Comments ({{ comments().length }})</h2>
            <div class="comment-list" *ngIf="comments().length > 0; else noComments">
              <article class="comment" *ngFor="let c of comments()">
                <p>{{ c.body }}</p>
                <small>{{ c.author.displayName }} · {{ c.createdAt | date:'short' }}</small>
              </article>
            </div>
            <ng-template #noComments><p class="muted">No comments yet.</p></ng-template>

            <form class="comment-form" (ngSubmit)="submitComment()">
              <label for="blogComment">Add a comment</label>
              <textarea id="blogComment" [(ngModel)]="commentBody" name="commentBody" rows="3" placeholder="Share your thoughts"></textarea>
              <button type="submit" class="btn btn-primary" [disabled]="commentSaving()">Post Comment</button>
            </form>
          </section>
        </article>
      </div>
    </section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 12% 0%, rgba(59, 130, 246, 0.09), transparent 30%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 900px; margin: 0 auto; }
    .detail { background: #fff; border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 20px; }
    .title-row { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
    h1 { margin: 0; }
    .summary { color: var(--color-text-secondary); margin: 8px 0; }
    .meta { color: var(--color-text-muted); font-size: 13px; display: flex; flex-wrap: wrap; gap: 12px; }
    .body {
      white-space: pre-wrap;
      line-height: 1.72;
      margin: 18px 0;
      color: #1e293b;
      border-top: 1px solid var(--color-border);
      border-bottom: 1px solid var(--color-border);
      padding: 16px 0;
    }
    .footer-row { display: flex; justify-content: space-between; gap: 10px; align-items: center; flex-wrap: wrap; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .tag { background: #eef2ff; color: var(--color-primary); border: 1px solid #c7d2fe; padding: 4px 8px; border-radius: 12px; font-size: 13px; text-decoration: none; transition: background 0.15s; }
    .tag:hover { background: #dbeafe; }
    .comments { margin-top: 20px; border-top: 1px solid var(--color-border); padding-top: 16px; }
    .comment-list { display: grid; gap: 10px; margin-bottom: 14px; }
    .comment { background: var(--color-surface-muted); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 12px; }
    .comment p { margin: 0 0 6px; }
    .comment small { color: var(--color-text-muted); }
    .muted { color: var(--color-text-muted); }
    .comment-form { display: grid; gap: 8px; }
    .comment-form textarea { width: 100%; border: 1px solid var(--color-border); border-radius: 8px; padding: 10px 12px; font: inherit; background: var(--color-surface-muted); }
    .comment-form textarea:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12); background: #fff; }
    .comment-form label { font-size: 14px; font-weight: 600; }

    @media (max-width: 768px) {
      .detail { padding: 16px; }
    }
  `]
})
export class BlogDetailPageComponent implements OnInit {
  blog = signal<BlogPost | null>(null);
  comments = signal<Comment[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  commentSaving = signal(false);
  commentBody = '';

  constructor(private route: ActivatedRoute, private blogsService: BlogsService) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Blog not found.');
      this.loading.set(false);
      return;
    }

    this.blogsService.getBlogById(id).subscribe({
      next: b => {
        this.blog.set(b);
        this.blogsService.getBlogComments(id).subscribe({
          next: items => {
            this.comments.set(items);
            this.loading.set(false);
          },
          error: () => {
            this.comments.set([]);
            this.loading.set(false);
          }
        });
      },
      error: () => {
        this.error.set('Blog not found.');
        this.loading.set(false);
      }
    });
  }

  toggleLike(): void {
    const current = this.blog();
    if (!current) return;

    this.blogsService.likeBlog(current.id).subscribe({
      next: updated => this.blog.set({ ...updated }),
      error: () => this.error.set('Unable to update like right now.')
    });
  }

  submitComment(): void {
    const body = this.commentBody.trim();
    const current = this.blog();
    if (!current || !body) return;

    this.commentSaving.set(true);
    this.blogsService.addBlogComment(current.id, body).subscribe({
      next: comment => {
        this.comments.set([...this.comments(), comment]);
        this.blog.set({ ...current, commentCount: this.comments().length });
        this.commentBody = '';
        this.commentSaving.set(false);
      },
      error: () => {
        this.error.set('Unable to post comment right now.');
        this.commentSaving.set(false);
      }
    });
  }
}
