import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="footer">
      <div class="footer-container">
        <div class="footer-section">
          <h4>Community Platform</h4>
          <p>Discussion-first collaboration hub for teams and experts.</p>
        </div>
        <div class="footer-section">
          <h4>Quick Links</h4>
          <a href="/questions">Questions</a>
          <a href="/blogs">Blogs</a>
          <a href="/topics">Topics</a>
        </div>
        <div class="footer-section">
          <h4>Resources</h4>
          <a href="/search">Search</a>
          <a href="/notifications">Notifications</a>
          <a href="/settings/notifications">Preferences</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2026 Community Platform. All rights reserved.</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: #ffffff;
      border-top: 1px solid var(--color-border);
      padding: 30px 20px 18px;
      margin-top: 42px;
    }

    .footer-container {
      max-width: 1280px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 28px;
      margin-bottom: 18px;
    }

    .footer-section {
      h4 {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.01em;
        margin-bottom: 10px;
      }

      p {
        color: var(--color-text-muted);
        font-size: 14px;
        line-height: 1.5;
      }

      a {
        display: block;
        color: var(--color-text-muted);
        text-decoration: none;
        font-size: 13px;
        margin-bottom: 6px;
        transition: color 0.2s;

        &:hover {
          color: var(--color-primary);
        }
      }
    }

    .footer-bottom {
      max-width: 1280px;
      margin: 0 auto;
      border-top: 1px solid #edf1f4;
      padding-top: 12px;
      text-align: center;
      color: var(--color-text-soft);
      font-size: 13px;
    }

    @media (max-width: 768px) {
      .footer {
        padding: 30px 16px 20px;
      }

      .footer-container {
        gap: 24px;
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class FooterComponent {}
