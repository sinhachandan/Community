import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BlogPost } from '../../../core/models';
import { PublishStatusBadgeComponent } from './publish-status-badge.component';

@Component({
  selector: 'app-blog-card',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe, PublishStatusBadgeComponent],
  template: `
    <article class="card">
      <div class="top-row">
        <h3><a [routerLink]="['/blogs', blog.id]">{{ blog.title }}</a></h3>
        <app-publish-status-badge [status]="blog.status"></app-publish-status-badge>
      </div>
      <p class="summary">{{ blog.summary }}</p>
      <div class="tags">
        <a class="tag" *ngFor="let tag of blog.tags" [routerLink]="['/tags', tag.slug]">{{ tag.name }}</a>
      </div>
      <div class="meta">
        <span>{{ blog.author.displayName }}</span>
        <span>{{ blog.createdAt | date:'mediumDate' }}</span>
        <span>{{ blog.likeCount }} likes</span>
        <span>{{ blog.commentCount }} comments</span>
      </div>
    </article>
  `,
  styles: [`
    .card {
      border: 1px solid var(--color-border);
      border-left: 4px solid #cbd5e1;
      border-radius: var(--radius-lg);
      padding: 20px 22px;
      background: #fff;
      transition: border-color .2s, box-shadow .2s, transform .2s;
    }
    .card:hover {
      border-color: #93c5fd;
      border-left-color: var(--color-primary);
      box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }
    .top-row { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; }
    h3 { margin: 0; font-size: var(--text-lg); font-weight: 600; }
    a { color: var(--color-text); text-decoration: none; }
    a:hover { color: var(--color-primary); }
    .summary { margin: 12px 0; color: var(--color-text-secondary); font-size: 15px; line-height: 1.55; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .tag { background: #eef2ff; color: var(--color-primary); border: 1px solid #c7d2fe; padding: 5px 12px; border-radius: var(--radius-pill); font-size: 12px; font-weight: 600; text-decoration: none; transition: background 0.15s; }
    .tag:hover { background: #dbeafe; }
    .meta { display: flex; flex-wrap: wrap; gap: 14px; color: var(--color-text-muted); font-size: 13px; }
  `]
})
export class BlogCardComponent {
  @Input({ required: true }) blog!: BlogPost;
}
