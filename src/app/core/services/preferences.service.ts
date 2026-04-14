import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { NotificationPreference, ApiResponse } from '../models';
import { environment } from '../../../environments/environment';

const DEFAULT_PREFERENCES: NotificationPreference = {
  userId: 'user_1',
  emailEnabled: true,
  inAppEnabled: true,
  commentAlerts: true,
  answerAlerts: true,
  mentionAlerts: true,
  upvoteAlerts: false,
  digestFrequency: 'daily'
};

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  private readonly apiUrl = `${environment.apiBaseUrl}/preferences/me`;
  private preferencesSignal = signal<NotificationPreference>(DEFAULT_PREFERENCES);

  preferences = this.preferencesSignal.asReadonly();

  constructor(private http: HttpClient) {}

  getPreferences(): Observable<NotificationPreference> {
    return this.http.get<ApiResponse<any>>(this.apiUrl).pipe(
      map(res => {
        const d = res.data ?? {};
        return {
          ...DEFAULT_PREFERENCES,
          answerAlerts: d.notifyOnAnswer ?? DEFAULT_PREFERENCES.answerAlerts,
          commentAlerts: d.notifyOnComment ?? DEFAULT_PREFERENCES.commentAlerts,
          mentionAlerts: d.notifyOnMention ?? DEFAULT_PREFERENCES.mentionAlerts,
          inAppEnabled: true,
          emailEnabled: true,
          upvoteAlerts: DEFAULT_PREFERENCES.upvoteAlerts,
          digestFrequency: DEFAULT_PREFERENCES.digestFrequency
        } as NotificationPreference;
      }),
      tap(pref => this.preferencesSignal.set(pref))
    );
  }

  updatePreferences(update: Partial<NotificationPreference>): Observable<NotificationPreference> {
    const payload = {
      notifyOnAnswer: update.answerAlerts,
      notifyOnComment: update.commentAlerts,
      notifyOnMention: update.mentionAlerts,
      notifyOnAcceptedAnswer: true
    };
    return this.http.patch<ApiResponse<any>>(this.apiUrl, payload).pipe(
      map(res => {
        const d = res.data ?? {};
        return {
          ...DEFAULT_PREFERENCES,
          answerAlerts: d.notifyOnAnswer ?? update.answerAlerts ?? DEFAULT_PREFERENCES.answerAlerts,
          commentAlerts: d.notifyOnComment ?? update.commentAlerts ?? DEFAULT_PREFERENCES.commentAlerts,
          mentionAlerts: d.notifyOnMention ?? update.mentionAlerts ?? DEFAULT_PREFERENCES.mentionAlerts,
          inAppEnabled: update.inAppEnabled ?? DEFAULT_PREFERENCES.inAppEnabled,
          emailEnabled: update.emailEnabled ?? DEFAULT_PREFERENCES.emailEnabled,
          upvoteAlerts: update.upvoteAlerts ?? DEFAULT_PREFERENCES.upvoteAlerts,
          digestFrequency: update.digestFrequency ?? DEFAULT_PREFERENCES.digestFrequency
        } as NotificationPreference;
      }),
      tap(next => this.preferencesSignal.set(next))
    );
  }

  resetPreferences(): Observable<NotificationPreference> {
    return this.updatePreferences(DEFAULT_PREFERENCES);
  }
}
