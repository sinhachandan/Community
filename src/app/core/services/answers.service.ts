import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Answer, ApiResponse } from '../models';
import { mapAnswer } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AnswersService {
  private readonly baseUrl = `${environment.apiBaseUrl}`;

  constructor(private http: HttpClient) {}

  getAnswersByQuestion(questionId: string): Observable<Answer[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.baseUrl}/questions/${questionId}/answers`).pipe(
      map(res => res.data.map(mapAnswer))
    );
  }

  createAnswer(questionId: string, body: string): Observable<Answer> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/questions/${questionId}/answers`, { body }).pipe(
      map(res => mapAnswer(res.data))
    );
  }

  voteAnswer(answerId: string, vote: 'up' | 'down'): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/answers/${answerId}/vote`, {
      value: vote === 'up' ? 'UP' : 'DOWN'
    });
  }
}
