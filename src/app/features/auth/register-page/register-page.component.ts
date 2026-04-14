import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="register-page">
      <div class="register-container">
        <div class="register-card">
          <h1>Create Account</h1>
          <p class="subtitle">Join our community</p>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="register-form">
            <div *ngIf="error()" class="error-state">
              {{ error() }}
              <button type="button" class="close-btn" (click)="error.set(null)">×</button>
            </div>

            <div class="form-group">
              <label for="displayName">Display Name</label>
              <input
                id="displayName"
                type="text"
                formControlName="displayName"
                placeholder="Your name"
                [class.error]="isFieldInvalid('displayName')"
              />
              <div *ngIf="isFieldInvalid('displayName')" class="error-message">
                Display name is required
              </div>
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
                placeholder="At least 8 characters"
                [class.error]="isFieldInvalid('password')"
              />
              <div *ngIf="isFieldInvalid('password')" class="error-message">
                Password must be at least 8 characters
              </div>
            </div>

            <div class="form-group">
              <label for="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                placeholder="Confirm password"
                [class.error]="isFieldInvalid('confirmPassword')"
              />
              <div *ngIf="isFieldInvalid('confirmPassword')" class="error-message">
                Passwords do not match
              </div>
            </div>

            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="isLoading()"
            >
              <span *ngIf="isLoading()" class="loading-spinner"></span>
              <span *ngIf="!isLoading()">Create Account</span>
            </button>
          </form>

          <div class="register-links">
            <p>
              Already have an account?
              <a routerLink="/login">Sign in here</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-page {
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

    .register-container {
      width: 100%;
      max-width: 400px;
    }

    .register-card {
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

    .register-form {
      margin-bottom: 24px;
    }

    .register-links {
      text-align: center;
      border-top: 1px solid var(--color-border);
      padding-top: 16px;

      p {
        font-size: 14px;

        a {
          color: var(--color-primary);
          text-decoration: none;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }

    @media (max-width: 480px) {
      .register-card {
        padding: 24px;
      }
    }
  `]
})
export class RegisterPageComponent {
  registerForm: FormGroup;
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      displayName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    const formError = this.registerForm.hasError('passwordMismatch') && (fieldName === 'confirmPassword');
    return !!(field && (field.invalid || formError) && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.authService.register(this.registerForm.value).subscribe(
      () => {
        this.router.navigate(['/home']);
      },
      error => {
        this.error.set('Registration failed. Please try again.');
        this.isLoading.set(false);
      }
    );
  }
}
