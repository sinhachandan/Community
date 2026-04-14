import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { User, ApiResponse, PaginatedResponse } from '../models';
import { mapUser } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly adminUsersUrl = `${environment.apiBaseUrl}/admin/users`;
  private readonly profileUrl = `${environment.apiBaseUrl}/profile/me`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<PaginatedResponse<any>>(this.adminUsersUrl).pipe(
      map(res => res.data.map(mapUser))
    );
  }

  getUserById(id: string): Observable<User> {
    return this.http.get<ApiResponse<any>>(this.profileUrl).pipe(
      map(res => mapUser(res.data)),
      catchError(() => this.http.get<ApiResponse<any>>(`${this.adminUsersUrl}/${id}`).pipe(map(res => mapUser(res.data))))
    );
  }

  searchUsers(query: string): Observable<User[]> {
    return this.getUsers().pipe(
      map(users => {
        const lower = query.toLowerCase();
        return users.filter(u =>
          u.displayName.toLowerCase().includes(lower) ||
          u.email.toLowerCase().includes(lower)
        );
      })
    );
  }

  updateUser(id: string, updates: Partial<User>): Observable<User> {
    return this.http.patch<ApiResponse<any>>(this.profileUrl, {
      displayName: updates.displayName,
      bio: updates.bio,
      avatarUrl: updates.avatarUrl,
      expertise: updates.expertise,
      interests: updates.interests
    }).pipe(
      map(res => mapUser(res.data))
    );
  }

  updateUserRole(id: string, role: 'user' | 'moderator' | 'admin'): Observable<User> {
    const roleMap: Record<'user' | 'moderator' | 'admin', string> = {
      user: 'USER',
      moderator: 'MODERATOR',
      admin: 'ADMIN'
    };
    return this.http.patch<ApiResponse<any>>(`${this.adminUsersUrl}/${id}/role`, { role: roleMap[role] }).pipe(
      map(res => mapUser(res.data))
    );
  }
}
