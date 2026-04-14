import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { PreferencesService } from '../../../core/services/preferences.service';
import { NotificationPreference } from '../../../core/models';

@Component({
  selector: 'app-notification-settings-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page"><div class="container">
      <h1>Notification Settings</h1>
      <p class="sub">Control alerts and delivery preferences.</p>

      <form [formGroup]="form" class="card" (ngSubmit)="save()">
        <div *ngIf="error()" class="error-state">{{ error() }}</div>
        <div *ngIf="success()" class="success-state">{{ success() }}</div>

        <label><input type="checkbox" formControlName="inAppEnabled" /> In-app notifications enabled</label>
        <label><input type="checkbox" formControlName="emailEnabled" /> Email notifications enabled (placeholder)</label>
        <label><input type="checkbox" formControlName="commentAlerts" /> Comment alerts</label>
        <label><input type="checkbox" formControlName="answerAlerts" /> Answer alerts</label>
        <label><input type="checkbox" formControlName="mentionAlerts" /> Mention alerts</label>
        <label><input type="checkbox" formControlName="upvoteAlerts" /> Upvote alerts</label>

        <label>Digest frequency
          <select formControlName="digestFrequency">
            <option value="instant">Instant</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="never">Never</option>
          </select>
        </label>

        <div class="actions">
          <button class="btn btn-primary" type="submit" [disabled]="saving()">Save Preferences</button>
          <button class="btn btn-outline" type="button" [disabled]="saving()" (click)="reset()">Reset</button>
        </div>
      </form>
    </div></section>
  `,
  styles: [`
    .page {
      padding: 24px 16px 32px;
      background: radial-gradient(circle at 90% 0%, rgba(14, 116, 144, 0.08), transparent 28%), var(--color-surface-muted);
      min-height: calc(100vh - 64px);
    }
    .container { max-width: 850px; margin: 0 auto; }
    .sub { color: var(--color-text-muted); margin-top: -4px; }
    .card {
      display: grid;
      gap: 14px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: #fff;
      padding: 20px;
    }
    label {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      cursor: pointer;
      padding: 6px 8px;
      border-radius: 8px;
      transition: background .15s;
    }
    label:hover { background: #f1f5f9; }
    label input[type="checkbox"] {
      width: 18px;
      height: 18px;
      accent-color: var(--color-primary);
    }
    select {
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 8px 10px;
      width: 220px;
      background: var(--color-surface-muted);
    }
    select:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.12); background: #fff; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; }
    @media (max-width: 768px) { .card { padding: 16px; } select { width: 100%; } }
  `]
})
export class NotificationSettingsPageComponent implements OnInit {
  saving = signal(false);
  success = signal<string | null>(null);
  error = signal<string | null>(null);

  form = this.fb.group({
    inAppEnabled: [true],
    emailEnabled: [true],
    commentAlerts: [true],
    answerAlerts: [true],
    mentionAlerts: [true],
    upvoteAlerts: [false],
    digestFrequency: ['daily']
  });

  constructor(private fb: FormBuilder, private preferences: PreferencesService) {}

  ngOnInit(): void {
    this.preferences.getPreferences().subscribe(pref => this.form.patchValue(pref));
  }

  save(): void {
    this.saving.set(true);
    this.error.set(null);
    const raw = this.form.getRawValue();
    const payload: Partial<NotificationPreference> = {
      inAppEnabled: !!raw.inAppEnabled,
      emailEnabled: !!raw.emailEnabled,
      commentAlerts: !!raw.commentAlerts,
      answerAlerts: !!raw.answerAlerts,
      mentionAlerts: !!raw.mentionAlerts,
      upvoteAlerts: !!raw.upvoteAlerts,
      digestFrequency: (raw.digestFrequency as NotificationPreference['digestFrequency']) || 'daily'
    };
    this.preferences.updatePreferences(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set('Preferences saved.');
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save preferences.');
      }
    });
  }

  reset(): void {
    this.saving.set(true);
    this.preferences.resetPreferences().subscribe({
      next: pref => {
        this.form.patchValue(pref);
        this.saving.set(false);
        this.success.set('Preferences reset.');
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not reset preferences.');
      }
    });
  }
}
