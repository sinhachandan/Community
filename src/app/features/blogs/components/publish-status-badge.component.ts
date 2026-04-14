import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BlogStatus } from '../../../core/models';

@Component({
  selector: 'app-publish-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [class.draft]="status==='draft'" [class.published]="status==='published'" [class.archived]="status==='archived'">{{ status }}</span>`,
  styles: [`
    .badge { text-transform: capitalize; font-size: 12px; padding: 4px 10px; border-radius: var(--radius-pill); font-weight: 600; }
    .draft { background: #fff7ed; color: #9a3412; border: 1px solid #fed7aa; }
    .published { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .archived { background: #f1f5f9; color: var(--color-text-secondary); border: 1px solid var(--color-border); }
  `]
})
export class PublishStatusBadgeComponent {
  @Input({ required: true }) status!: BlogStatus;
}
