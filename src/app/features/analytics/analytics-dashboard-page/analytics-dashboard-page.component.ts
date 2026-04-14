import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe, PercentPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { ModerationService } from '../../../core/services/moderation.service';
import { AnalyticsSummary } from '../../../core/models';

@Component({
  selector: 'app-analytics-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe, PercentPipe],
  template: `
    <section class="page"><div class="container">
      <header class="header">
        <div>
          <h1>Analytics Dashboard</h1>
          <p class="sub">Community performance, engagement, and governance metrics.</p>
        </div>
        <a class="btn btn-outline" routerLink="/moderation">Open Moderation Queue</a>
      </header>

      <div *ngIf="loading()">Loading analytics...</div>
      <div *ngIf="error()" class="error-state">{{ error() }}</div>

      <ng-container *ngIf="summary() as s">
        <div class="metrics">
          <article class="metric"><h4>Total Users</h4><p>{{ s.totalUsers }}</p></article>
          <article class="metric"><h4>Active Users (Month)</h4><p>{{ s.activeUsersThisMonth }}</p></article>
          <article class="metric"><h4>Total Questions</h4><p>{{ s.totalQuestions }}</p></article>
          <article class="metric"><h4>Total Blogs</h4><p>{{ s.totalBlogs }}</p></article>
          <article class="metric"><h4>Solved Rate</h4><p>{{ s.solvedRate | percent:'1.0-0' }}</p></article>
          <article class="metric"><h4>Flagged Content</h4><p>{{ flaggedCount() }}</p></article>
        </div>

        <div class="grid-two">
          <section class="panel">
            <h3>Top Contributors</h3>
            <article class="line" *ngFor="let c of s.topContributors">
              <div>
                <strong>{{ c.rank }}. {{ c.user.displayName }}</strong>
                <small>{{ c.questionsAsked }} Q · {{ c.answersProvided }} A · {{ c.blogsPublished }} B</small>
              </div>
              <span>{{ c.reputationScore }} pts</span>
            </article>
          </section>

          <section class="panel">
            <h3>Recent Activity</h3>
            <article class="line" *ngFor="let a of s.recentActivities">
              <div>
                <strong>{{ a.title }}</strong>
                <small>{{ a.author.displayName }} · {{ a.type }}</small>
              </div>
              <span>{{ a.timestamp | date:'short' }}</span>
            </article>
          </section>
        </div>

        <p class="last-updated">Last updated {{ s.lastUpdated | date:'medium' }}</p>
      </ng-container>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 15% 0%, rgba(99, 102, 241, 0.09), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1120px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; align-items: center; }
    .sub { color: var(--color-text-muted); margin-top: 4px; }
    .metrics { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; margin-top: 14px; }
    .metric {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 16px;
      transition: border-color .18s, box-shadow .18s;
    }
    .metric:hover {
      border-color: #93c5fd;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
    }
    .metric h4 { margin: 0; font-size: 13px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .04em; }
    .metric p { margin: 8px 0 0; font-size: 28px; font-weight: 700; color: var(--color-text); }
    .grid-two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
    .panel { border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: #fff; padding: 16px; }
    .panel h3 { margin-top: 0; }
    .line {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid #f1f5f9;
    }
    .line:last-child { border-bottom: none; }
    .line small { display: block; color: var(--color-text-muted); margin-top: 2px; }
    .last-updated { margin-top: 12px; color: var(--color-text-soft); font-size: 13px; }
    @media (max-width: 900px) { .metrics { grid-template-columns: repeat(2, minmax(0,1fr)); } .grid-two { grid-template-columns: 1fr; } }
    @media (max-width: 560px) { .metrics { grid-template-columns: 1fr; } }
  `]
})
export class AnalyticsDashboardPageComponent implements OnInit {
  summary = signal<AnalyticsSummary | null>(null);
  moderationPending = signal(0);
  loading = signal(true);
  error = signal<string | null>(null);

  flaggedCount = computed(() => this.summary()?.flaggedContentCount ?? this.moderationPending());

  constructor(private analyticsService: AnalyticsService, private moderationService: ModerationService) {}

  ngOnInit(): void {
    this.analyticsService.getAnalyticsSummary().subscribe({
      next: summary => {
        this.summary.set(summary);
        this.moderationService.getPendingReportsCount().subscribe({
          next: count => {
            this.moderationPending.set(count);
            this.loading.set(false);
          },
          error: () => {
            this.loading.set(false);
          }
        });
      },
      error: () => {
        this.error.set('Unable to load analytics data.');
        this.loading.set(false);
      }
    });
  }
}
