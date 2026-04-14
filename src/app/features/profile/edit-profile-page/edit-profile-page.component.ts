import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { AvatarUploaderComponent } from '../components/avatar-uploader.component';

@Component({
  selector: 'app-edit-profile-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, AvatarUploaderComponent],
  template: `
    <section class="page"><div class="container">
      <h1>Edit Profile</h1>

      <form [formGroup]="form" class="card" (ngSubmit)="save()">
        <div *ngIf="error()" class="error-state">{{ error() }}</div>
        <div *ngIf="success()" class="success-state">{{ success() }}</div>

        <label>Display Name *</label>
        <input formControlName="displayName" />

        <label>Bio</label>
        <textarea rows="4" formControlName="bio"></textarea>

        <label>Expertise (comma separated)</label>
        <input formControlName="expertise" placeholder="Angular, TypeScript, RxJS" />

        <label>Interests (comma separated)</label>
        <input formControlName="interests" placeholder="Architecture, UI, Testing" />

        <div>
          <app-avatar-uploader (selected)="onAvatarSelected($event)"></app-avatar-uploader>
          <p class="hint">Avatar upload is mock-only and stored in browser state.</p>
        </div>

        <div class="actions">
          <button class="btn btn-primary" type="submit" [disabled]="saving()">Save Changes</button>
          <a class="btn btn-outline" routerLink="/profile">Cancel</a>
        </div>
      </form>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 10% 0%, rgba(59, 130, 246, 0.09), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 850px; margin: 0 auto; }
    .card { display: grid; gap: 12px; border: 1px solid var(--color-border); background: #fff; border-radius: var(--radius-lg); padding: 20px; }
    label { font-weight: 600; font-size: 14px; color: #1e293b; }
    input, textarea {
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 10px 12px;
      font: inherit;
      width: 100%;
      background: var(--color-surface-muted);
    }
    input:focus, textarea:focus {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12);
      background: #fff;
    }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 8px; }
    .hint { font-size: 13px; color: var(--color-text-muted); margin-top: 6px; }
    @media (max-width: 768px) { .card { padding: 16px; } }
  `]
})
export class EditProfilePageComponent implements OnInit {
  saving = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  avatarDataUrl = '';

  form = this.fb.group({
    displayName: ['', [Validators.required]],
    bio: [''],
    expertise: [''],
    interests: ['']
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private users: UserService, private router: Router) {}

  ngOnInit(): void {
    const current = this.auth.getCurrentUser();
    if (!current) {
      this.error.set('Unable to load current user.');
      return;
    }

    this.avatarDataUrl = current.avatarUrl || '';
    this.form.patchValue({
      displayName: current.displayName,
      bio: current.bio || '',
      expertise: (current.expertise || []).join(', '),
      interests: (current.interests || []).join(', ')
    });
  }

  onAvatarSelected(dataUrl: string): void {
    this.avatarDataUrl = dataUrl;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please fill required fields.');
      return;
    }

    const current = this.auth.getCurrentUser();
    if (!current) return;

    this.saving.set(true);
    this.error.set(null);

    const split = (v: string | null | undefined) => (v || '').split(',').map(s => s.trim()).filter(Boolean);

    this.users.updateUser(current.id, {
      displayName: (this.form.value.displayName || '').trim(),
      bio: (this.form.value.bio || '').trim(),
      expertise: split(this.form.value.expertise),
      interests: split(this.form.value.interests),
      avatarUrl: this.avatarDataUrl || current.avatarUrl
    }).subscribe({
      next: updated => {
        this.auth.updateCurrentUser(updated);
        this.saving.set(false);
        this.success.set('Profile updated successfully.');
        setTimeout(() => this.router.navigate(['/profile']), 400);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save profile updates right now.');
      }
    });
  }
}
