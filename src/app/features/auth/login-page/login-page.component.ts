import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="login-page">
      <div class="login-container">
        <div class="login-card">
          <h1>Welcome Back</h1>
          <p class="subtitle">Sign in to access your community</p>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
            <div *ngIf="error()" class="error-state">
              {{ error() }}
              <button type="button" class="close-btn" (click)="error.set(null)">×</button>
            </div>

            <div class="form-group">
              <label for="email">Email</label>
              <input
                id="email"
                type="email"
                formControlName="email"
                placeholder="your@email.com"
                [class.error]="isFieldInvalid('email')"
              />
              <div *ngIf="isFieldInvalid('email')" class="error-message">
                Please enter a valid email address
              </div>
            </div>

            <div class="form-group">
              <label for="password">Password</label>
              <input
                id="password"
                type="password"
                formControlName="password"
                placeholder="Enter your password"
                [class.error]="isFieldInvalid('password')"
              />
              <div *ngIf="isFieldInvalid('password')" class="error-message">
                Password is required
              </div>
            </div>

            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="isLoading()"
            >
              <span *ngIf="isLoading()" class="loading-spinner"></span>
              <span *ngIf="!isLoading()">Sign In</span>
            </button>
          </form>

          <div class="login-links">
            <p>
              Don't have an account?
              <a routerLink="/register">Sign up here</a>
            </p>
            <p>
              <a routerLink="/forgot-password">Forgot your password?</a>
            </p>
          </div>

          <!-- Demo Credentials -->
          <div class="demo-section">
            <h4>Demo Credentials</h4>
            <p style="font-size: 12px; color: #999;">
              Email: alice&#64;example.com<br />
              Password: any password
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 64px);
      background:
        radial-gradient(circle at 20% 30%, rgba(59, 130, 246, 0.12), transparent 35%),
        radial-gradient(circle at 80% 70%, rgba(14, 165, 233, 0.08), transparent 35%),
        var(--color-surface-muted);
      padding: 40px 20px;
    }

    .login-container {
      width: 100%;
      max-width: 400px;
    }

    .login-card {
      background: white;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 36px;
      box-shadow: var(--shadow-lg);

      h1 {
        text-align: center;
        margin-bottom: 8px;
      }

      .subtitle {
        text-align: center;
        color: var(--color-text-muted);
        margin-bottom: 24px;
      }
    }

    .login-form {
      margin-bottom: 24px;
    }

    .login-links {
      text-align: center;
      border-top: 1px solid var(--color-border);
      padding-top: 16px;

      p {
        font-size: 14px;
        margin-bottom: 8px;

        a {
          color: var(--color-primary);
          text-decoration: none;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }

    .demo-section {
      background: #f1f5f9;
      padding: 14px;
      border-radius: var(--radius-lg);
      margin-top: 16px;

      h4 {
        font-size: 12px;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: .04em;
        color: var(--color-text-muted);
      }

      p {
        margin: 0;
        font-family: 'SF Mono', 'Fira Code', monospace;
      }
    }

    @media (max-width: 480px) {
      .login-card {
        padding: 24px;
      }
    }
  `]
})
export class LoginPageComponent {
  loginForm: FormGroup;
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['alice@example.com', [Validators.required, Validators.email]],
      password: ['password', Validators.required]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.authService.login(this.loginForm.value).subscribe(
      () => {
        this.router.navigate(['/home']);
      },
      error => {
        this.error.set('Invalid email or password. Please try again.');
        this.isLoading.set(false);
      }
    );
  }
}
