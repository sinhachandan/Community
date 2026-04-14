import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModerationService } from '../../../core/services/moderation.service';
import { ModerationAction, ReportCase, ReportStatus } from '../../../core/models';

@Component({
  selector: 'app-moderation-queue-page',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  template: `
    <section class="page"><div class="container">
      <header class="row">
        <div>
          <h1>Moderation Queue</h1>
          <p class="sub">Review reported content and take moderation actions.</p>
        </div>
        <select [(ngModel)]="statusFilter" (ngModelChange)="loadReports()" aria-label="Filter moderation cases">
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="reviewing">Reviewing</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </header>

      <div *ngIf="loading()">Loading moderation queue...</div>
      <div *ngIf="error()" class="error-state">{{ error() }}</div>

      <div *ngIf="!loading() && reports().length === 0" class="empty-state"><p>No cases found for this filter.</p></div>

      <div class="list" *ngIf="!loading() && reports().length > 0">
        <article class="case" *ngFor="let report of reports()">
          <div class="case-head">
            <h3>{{ report.contentType | titlecase }} · {{ report.reason | titlecase }}</h3>
            <span class="status" [class.pending]="report.status==='pending'" [class.resolved]="report.status==='resolved'">{{ report.status }}</span>
          </div>
          <p class="desc">{{ report.description }}</p>
          <div class="meta">
            <span>Reporter: {{ report.reportedBy.displayName }}</span>
            <span>Created: {{ report.createdAt | date:'short' }}</span>
            <span *ngIf="report.action">Action: {{ report.action }}</span>
          </div>

          <div class="actions" *ngIf="report.status !== 'resolved'">
            <select [(ngModel)]="selectedAction[report.id]" aria-label="Select moderation action">
              <option value="no_action">No action</option>
              <option value="hidden">Hide content</option>
              <option value="removed">Remove content</option>
              <option value="warning">Warn user</option>
              <option value="suspended">Suspend user</option>
            </select>
            <input [(ngModel)]="notes[report.id]" placeholder="Moderation note" aria-label="Moderation note" />
            <button class="btn btn-primary" (click)="resolve(report)">Resolve</button>
          </div>
        </article>
      </div>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 12% 0%, rgba(245, 158, 11, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 1100px; margin: 0 auto; }
    .row { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; align-items: center; }
    .sub { color: var(--color-text-muted); margin-top: 4px; }
    select, input {
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 8px 10px;
      background: var(--color-surface-muted);
    }
    select:focus, input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12); background: #fff; }
    .list { display: grid; gap: 12px; margin-top: 14px; }
    .case {
      border: 1px solid var(--color-border);
      border-left: 4px solid #cbd5e1;
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 16px;
      transition: border-color .18s, box-shadow .18s;
    }
    .case:hover {
      border-color: #93c5fd;
      border-left-color: var(--color-primary);
      box-shadow: var(--shadow-md);
    }
    .case-head { display: flex; justify-content: space-between; gap: 10px; align-items: center; }
    h3 { margin: 0; }
    .status {
      text-transform: capitalize;
      font-size: 12px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      background: #f1f5f9;
      color: var(--color-text-secondary);
    }
    .status.pending { background: #fff7ed; color: #9a3412; border: 1px solid #fed7aa; }
    .status.resolved { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .desc { margin: 8px 0; color: var(--color-text-secondary); }
    .meta { display: flex; gap: 12px; flex-wrap: wrap; color: var(--color-text-muted); font-size: 13px; }
    .actions { display: grid; grid-template-columns: 170px 1fr auto; gap: 8px; margin-top: 12px; }
    @media (max-width: 768px) { .actions { grid-template-columns: 1fr; } }
  `]
})
export class ModerationQueuePageComponent implements OnInit {
  reports = signal<ReportCase[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  statusFilter: ReportStatus | 'all' = 'all';

  selectedAction: Record<string, ModerationAction> = {};
  notes: Record<string, string> = {};

  constructor(private moderationService: ModerationService) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loading.set(true);
    const status = this.statusFilter === 'all' ? undefined : this.statusFilter;
    this.moderationService.getReports(status).subscribe({
      next: items => {
        this.reports.set(items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load moderation queue.');
        this.loading.set(false);
      }
    });
  }

  resolve(report: ReportCase): void {
    const action = this.selectedAction[report.id] || 'no_action';
    const note = (this.notes[report.id] || '').trim();

    this.moderationService.reviewReport(report.id, { action, note }).subscribe({
      next: updated => {
        this.reports.set(this.reports().map(r => r.id === updated.id ? updated : r));
      },
      error: () => {
        this.error.set('Failed to resolve case.');
      }
    });
  }
}
