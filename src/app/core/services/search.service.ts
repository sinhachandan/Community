import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Question, BlogPost, User, Topic, ApiResponse } from '../models';
import { mapBlogPost, mapQuestion, mapTopic, mapUser } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

export interface SearchResults {
  questions: Question[];
  blogs: BlogPost[];
  users: User[];
  topics: Topic[];
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private readonly apiUrl = `${environment.apiBaseUrl}/search`;

  constructor(private http: HttpClient) {}

  globalSearch(query: string): Observable<SearchResults> {
    const params = new HttpParams().set('q', query).set('type', 'all');
    return this.http.get<ApiResponse<any>>(this.apiUrl, { params }).pipe(
      map(res => {
        const payload = res.data ?? {};
        return {
          questions: Array.isArray(payload.questions) ? payload.questions.map(mapQuestion) : [],
          blogs: Array.isArray(payload.blogs) ? payload.blogs.map(mapBlogPost) : [],
          users: Array.isArray(payload.users) ? payload.users.map(mapUser) : [],
          topics: Array.isArray(payload.topics) ? payload.topics.map(mapTopic) : []
        };
      })
    );
  }

  searchQuestions(query: string): Observable<Question[]> {
    const params = new HttpParams().set('q', query).set('type', 'question');
    return this.http.get<ApiResponse<any>>(this.apiUrl, { params }).pipe(
      map(res => {
        if (Array.isArray(res.data)) return res.data.map(mapQuestion);
        if (Array.isArray(res.data?.questions)) return res.data.questions.map(mapQuestion);
        return [];
      })
    );
  }

  searchBlogs(query: string): Observable<BlogPost[]> {
    const params = new HttpParams().set('q', query).set('type', 'blog');
    return this.http.get<ApiResponse<any>>(this.apiUrl, { params }).pipe(
      map(res => {
        if (Array.isArray(res.data)) return res.data.map(mapBlogPost);
        if (Array.isArray(res.data?.blogs)) return res.data.blogs.map(mapBlogPost);
        return [];
      })
    );
  }

  searchUsers(query: string): Observable<User[]> {
    return this.globalSearch(query).pipe(map(r => r.users));
  }

  searchTopics(query: string): Observable<Topic[]> {
    return this.globalSearch(query).pipe(map(r => r.topics));
  }
}
