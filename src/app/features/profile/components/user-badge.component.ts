import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../core/models';

@Component({
  selector: 'app-user-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [class.admin]="user.role==='admin'" [class.moderator]="user.role==='moderator'">{{ user.role }}</span>`,
  styles: [`
    .badge { text-transform: capitalize; border-radius: var(--radius-pill); padding: 4px 10px; font-size: 13px; font-weight: 600; background: #eef2ff; color: var(--color-primary); }
    .moderator { background: #fff7ed; color: #9a3412; border: 1px solid #fed7aa; }
    .admin { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  `]
})
export class UserBadgeComponent {
  @Input({ required: true }) user!: User;
}
