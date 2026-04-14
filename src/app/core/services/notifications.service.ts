import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Notification, ApiResponse, PaginatedResponse } from '../models';
import { mapNotification } from '../utils/api-mappers';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/notifications`;
  private notificationsSignal = signal<Notification[]>([]);

  // Computed signals
  public notifications = this.notificationsSignal.asReadonly();
  public unreadCount = computed(() => 
    this.notificationsSignal().filter(n => !n.isRead).length
  );

  constructor(private http: HttpClient, private authService: AuthService) {
    if (this.authService.getToken()) {
      this.refresh().subscribe();
    }
  }

  getNotifications(): Observable<Notification[]> {
    return this.refresh();
  }

  markAsRead(id: string): Observable<Notification> {
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/${id}/read`, {}).pipe(
      tap(() => {
        this.notificationsSignal.update(notifs => notifs.map(n => n.id === id ? { ...n, isRead: true } : n));
      }),
      map(() => {
        const notification = this.notificationsSignal().find(n => n.id === id);
        if (!notification) throw new Error('Notification not found');
        return notification;
      })
    );
  }

  markAllAsRead(): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/read-all`, {}).pipe(
      tap(() => {
        this.notificationsSignal.update(notifs => notifs.map(n => ({ ...n, isRead: true })));
      })
    );
  }

  deleteNotification(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.notificationsSignal.update(notifs => notifs.filter(n => n.id !== id));
      })
    );
  }

  getUnreadCount(): Observable<number> {
    return this.refresh().pipe(map(items => items.filter(n => !n.isRead).length));
  }

  private refresh(): Observable<Notification[]> {
    if (!this.authService.getToken()) {
      this.notificationsSignal.set([]);
      return of([]);
    }

    const params = new HttpParams();
    return this.http.get<PaginatedResponse<any>>(this.apiUrl, { params }).pipe(
      map(res => res.data.map(mapNotification)),
      tap(items => this.notificationsSignal.set(items))
    );
  }
}
