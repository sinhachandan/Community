import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { Tag, Question, BlogPost, ApiResponse, PaginatedResponse } from '../models';
import { mapBlogPost, mapQuestion, mapTag } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

export interface TagWithCounts extends Tag {
  questionCount: number;
  blogCount: number;
  totalCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class TagsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/tags`;
  private readonly discoveryUrl = `${environment.apiBaseUrl}/discover`;

  constructor(private http: HttpClient) {}

  getTags(): Observable<Tag[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}`).pipe(
      map(res => (Array.isArray(res.data) ? res.data : []).map(mapTag))
    );
  }

  getTagsWithCounts(): Observable<TagWithCounts[]> {
    return this.http.get<ApiResponse<any> | PaginatedResponse<any>>(`${this.discoveryUrl}/tags`).pipe(
      map((res: any) => {
        const rawList = Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.tags) ? res.data.tags : []);
        return rawList.map((tag: any) => ({
          ...mapTag(tag),
          questionCount: Number(tag.questionCount ?? 0),
          blogCount: Number(tag.blogCount ?? 0),
          totalCount: Number(tag.totalCount ?? (Number(tag.questionCount ?? 0) + Number(tag.blogCount ?? 0)))
        } as TagWithCounts));
      })
    );
  }

  getTagById(id: string): Observable<Tag> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
      map(res => mapTag(res.data))
    );
  }

  getTagBySlug(slug: string): Observable<TagWithCounts> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/by-slug/${slug}`).pipe(
      switchMap(tagRes =>
        this.http.get<ApiResponse<any>>(`${this.discoveryUrl}/tags/${slug}`).pipe(
          map((discoverRes: any) => {
            const rawTag = tagRes.data;
            const questionCount = Number(discoverRes?.data?.questionCount ?? 0);
            const blogCount = Number(discoverRes?.data?.blogCount ?? 0);
            return {
              ...mapTag(rawTag),
              questionCount,
              blogCount,
              totalCount: Number(discoverRes?.data?.totalCount ?? (questionCount + blogCount))
            };
          })
        )
      )
    );
  }

  getQuestionsByTag(tagSlug: string): Observable<Question[]> {
    return this.http.get<ApiResponse<any>>(`${this.discoveryUrl}/tags/${tagSlug}`).pipe(
      map((res: any) => {
        const items = Array.isArray(res?.data?.questions) ? res.data.questions : [];
        return items.map(mapQuestion);
      })
    );
  }

  getBlogsByTag(tagSlug: string): Observable<BlogPost[]> {
    return this.http.get<ApiResponse<any>>(`${this.discoveryUrl}/tags/${tagSlug}`).pipe(
      map((res: any) => {
        const items = Array.isArray(res?.data?.blogs) ? res.data.blogs : [];
        return items.map(mapBlogPost);
      })
    );
  }

  searchTags(query: string): Observable<Tag[]> {
    return this.getTags().pipe(
      map(tags => {
        const lower = query.toLowerCase();
        return tags.filter(t => t.name.toLowerCase().includes(lower));
      })
    );
  }

  createTag(tag: Omit<Tag, 'id' | 'usageCount' | 'slug'>): Observable<Tag> {
    return this.http.post<ApiResponse<any>>(`${environment.apiBaseUrl}/admin/tags`, tag).pipe(
      map(res => mapTag(res.data))
    );
  }

  updateTag(id: string, updates: Partial<Omit<Tag, 'id'>>): Observable<Tag> {
    return this.http.patch<ApiResponse<any>>(`${environment.apiBaseUrl}/admin/tags/${id}`, updates).pipe(
      map(res => mapTag(res.data))
    );
  }

  deleteTag(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/admin/tags/${id}`);
  }
}
