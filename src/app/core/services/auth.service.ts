import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, map, finalize, catchError } from 'rxjs/operators';
import { User, AuthCredentials, AuthResponse, RegisterData, ApiResponse } from '../models';
import { mapUser } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiBaseUrl}/auth`;
  
  // Signals for reactive state
  private currentUserSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);
  private isLoadingSignal = signal(false);

  // Computed signals
  public currentUser = this.currentUserSignal.asReadonly();
  public token = this.tokenSignal.asReadonly();
  public isLoading = this.isLoadingSignal.asReadonly();
  public isAuthenticated = computed(() => !!this.currentUserSignal());
  public userRole = computed(() => this.currentUserSignal()?.role ?? null);

  constructor(private http: HttpClient) {
    this.loadStoredSession();
  }

  private loadStoredSession(): void {
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('current_user');
    
    if (storedToken && storedToken !== 'undefined' && storedToken !== 'null') {
      this.tokenSignal.set(storedToken);
      if (storedUser) {
        try {
          this.currentUserSignal.set(JSON.parse(storedUser));
        } catch {
          this.currentUserSignal.set(null);
        }
      }

      this.http.get<ApiResponse<any>>(`${this.apiUrl}/me`).pipe(
        map(res => mapUser(res.data)),
        tap(user => this.setSession(user, storedToken)),
        catchError((error: HttpErrorResponse) => {
          // Keep local session on transient failures (server down/network issues)
          // to prevent unnecessary login redirects after refresh.
          if (error.status === 401 || error.status === 403) {
            this.clearSession();
          }
          return of(null);
        })
      ).subscribe();
    }
  }

  login(credentials: AuthCredentials): Observable<AuthResponse> {
    this.isLoadingSignal.set(true);

    return this.http.post<ApiResponse<{ token?: string; accessToken?: string; user: any }>>(`${this.apiUrl}/login`, {
      email: credentials.email,
      password: credentials.password
    }).pipe(
      map(res => ({ token: res.data.accessToken ?? res.data.token ?? '', user: mapUser(res.data.user) })),
      tap(response => this.setSession(response.user, response.token)),
      finalize(() => this.isLoadingSignal.set(false))
    );
  }

  register(data: RegisterData): Observable<AuthResponse> {
    this.isLoadingSignal.set(true);

    return this.http.post<ApiResponse<{ token?: string; accessToken?: string; user: any }>>(`${this.apiUrl}/register`, {
      email: data.email,
      password: data.password,
      displayName: data.displayName
    }).pipe(
      map(res => ({ token: res.data.accessToken ?? res.data.token ?? '', user: mapUser(res.data.user) })),
      tap(response => this.setSession(response.user, response.token)),
      finalize(() => this.isLoadingSignal.set(false))
    );
  }

  logout(): void {
    this.clearSession();
  }

  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<ApiResponse<{ message?: string }>>(`${this.apiUrl}/forgot-password`, { email }).pipe(
      map(res => ({ message: res.data?.message ?? 'Password reset request submitted.' }))
    );
  }

  getCurrentUser(): User | null {
    return this.currentUserSignal();
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  updateCurrentUser(user: User): void {
    this.currentUserSignal.set(user);
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  private setSession(user: User, token: string): void {
    if (!token) {
      throw new Error('Authentication token missing from API response');
    }
    this.currentUserSignal.set(user);
    this.tokenSignal.set(token);
    localStorage.setItem('auth_token', token);
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  private clearSession(): void {
    this.currentUserSignal.set(null);
    this.tokenSignal.set(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
  }
}
