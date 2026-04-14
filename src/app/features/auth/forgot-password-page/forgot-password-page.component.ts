import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="forgot-password-page">
      <div class="form-container">
        <div class="form-card">
          <h1>Reset Password</h1>
          <p class="subtitle">We'll send you an email to reset your password</p>

          <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="forgot-form">
            <div *ngIf="error()" class="error-state">
              {{ error() }}
              <button type="button" class="close-btn" (click)="error.set(null)">×</button>
            </div>

            <div *ngIf="submitted()" class="success-state">
              If an account with that email exists, we've sent a password reset link.
            </div>

            <div class="form-group" *ngIf="!submitted()">
              <label for="email">Email Address</label>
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

            <button
              *ngIf="!submitted()"
              type="submit"
              class="btn btn-primary"
              [disabled]="isLoading()"
            >
              <span *ngIf="isLoading()" class="loading-spinner"></span>
              <span *ngIf="!isLoading()">Send Reset Link</span>
            </button>
          </form>

          <div class="forgot-links">
            <p>
              Remember your password?
              <a routerLink="/login">Sign in here</a>
            </p>
            <p>
              Don't have an account?
              <a routerLink="/register">Create one</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .forgot-password-page {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 64px);
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 40px 20px;
    }

    .form-container {
      width: 100%;
      max-width: 400px;
    }

    .form-card {
      background: white;
      border-radius: var(--radius-lg);
      padding: 40px;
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

    .forgot-form {
      margin-bottom: 24px;
    }

    .forgot-links {
      text-align: center;
      border-top: 1px solid var(--color-border);
      padding-top: 16px;

      p {
        font-size: 14px;
        margin-bottom: 8px;

        a {
          color: var(--color-primary);

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }

    @media (max-width: 480px) {
      .form-card {
        padding: 24px;
      }
    }
  `]
})
export class ForgotPasswordPageComponent {
  forgotForm: FormGroup;
  isLoading = signal(false);
  submitted = signal(false);
  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.forgotForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.forgotForm.invalid) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.authService.forgotPassword(this.forgotForm.get('email')?.value).subscribe(
      () => {
        this.submitted.set(true);
        this.isLoading.set(false);
      },
      error => {
        this.error.set('An error occurred. Please try again.');
        this.isLoading.set(false);
      }
    );
  }
}
