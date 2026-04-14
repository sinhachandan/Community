import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-like-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button type="button" class="like-btn" [class.liked]="liked" (click)="clicked.emit()" [attr.aria-label]="liked ? 'Unlike post' : 'Like post'">
      <span>{{ liked ? '♥' : '♡' }}</span>
      <span>{{ count }}</span>
    </button>
  `,
  styles: [`
    .like-btn {
      border: 1px solid var(--color-border);
      background: #fff;
      border-radius: var(--radius-pill);
      padding: 6px 14px;
      display: inline-flex;
      gap: 8px;
      align-items: center;
      cursor: pointer;
      font-size: 14px;
      transition: all .18s;
    }
    .like-btn:hover { border-color: #f87171; background: #fff5f5; }
    .like-btn.liked { border-color: #cf222e; color: #cf222e; background: #fef2f2; }
  `]
})
export class LikeButtonComponent {
  @Input() liked = false;
  @Input() count = 0;
  @Output() clicked = new EventEmitter<void>();
}
