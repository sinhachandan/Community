import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { Question, CreateQuestionRequest, UpdateQuestionRequest, QuestionFilters, Answer, ApiResponse, PaginatedResponse } from '../models';
import { mapAnswer, mapQuestion } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class QuestionsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/questions`;
  private readonly cuidRegex = /^c[a-z0-9]{24}$/;

  constructor(private http: HttpClient) {}

  getQuestions(filters?: QuestionFilters): Observable<Question[]> {
    let params = new HttpParams();

    if (filters?.topicId) params = params.set('topicId', filters.topicId);
    if (filters?.solved !== undefined) params = params.set('solved', String(filters.solved));
    if (filters?.searchTerm) params = params.set('search', filters.searchTerm);
    if (filters?.tags && filters.tags.length > 0) params = params.set('tagId', filters.tags[0]);

    if (filters?.sortBy === 'mostVoted') params = params.set('sort', 'mostVoted');
    else if (filters?.sortBy === 'unanswered') params = params.set('sort', 'unanswered');
    else params = params.set('sort', 'latest');

    return this.http.get<PaginatedResponse<any>>(`${this.apiUrl}`, { params }).pipe(
      map(res => res.data.map(mapQuestion))
    );
  }

  getQuestionById(id: string): Observable<Question> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
      map(res => mapQuestion(res.data))
    );
  }

  createQuestion(request: CreateQuestionRequest): Observable<Question> {
    const validTagIds = (request.tags || []).map(t => t.id).filter(id => this.cuidRegex.test(id));

    return this.http.post<ApiResponse<any>>(`${this.apiUrl}`, {
      title: request.title,
      body: request.body,
      topicId: request.topicId,
      tagIds: validTagIds.length > 0 ? validTagIds : undefined
    }).pipe(
      map(res => mapQuestion(res.data))
    );
  }

  updateQuestion(id: string, request: UpdateQuestionRequest): Observable<Question> {
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/${id}`, {
      title: request.title,
      body: request.body,
      tagIds: request.tags?.map(t => t.id)
    }).pipe(
      map(res => mapQuestion(res.data))
    );
  }

  deleteQuestion(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  voteQuestion(id: string, vote: 'up' | 'down'): Observable<Question> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/vote`, {
      value: vote === 'up' ? 'UP' : 'DOWN'
    }).pipe(
      switchMap(() => this.getQuestionById(id))
    );
  }

  getAnswers(questionId: string): Observable<Answer[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/${questionId}/answers`).pipe(
      map(res => res.data.map(mapAnswer))
    );
  }

  createAnswer(questionId: string, body: string): Observable<Answer> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${questionId}/answers`, { body }).pipe(
      map(res => mapAnswer(res.data))
    );
  }

  acceptAnswer(questionId: string, answerId: string): Observable<Question> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${questionId}/answers/${answerId}/accept`, {}).pipe(
      switchMap(() => this.getQuestionById(questionId))
    );
  }

  unacceptAnswer(questionId: string): Observable<Question> {
    return this.getQuestionById(questionId).pipe(
      switchMap(question => {
        if (!question.acceptedAnswerId) {
          return of(question);
        }
        return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${questionId}/answers/${question.acceptedAnswerId}/accept`).pipe(
          switchMap(() => this.getQuestionById(questionId))
        );
      })
    );
  }
}
