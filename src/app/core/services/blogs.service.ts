import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { BlogPost, CreateBlogRequest, UpdateBlogRequest, BlogFilters, BlogStatus, Comment, ApiResponse, PaginatedResponse } from '../models';
import { mapBlogPost, mapComment } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BlogsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/blogs`;

  constructor(private http: HttpClient) {}

  getBlogs(filters?: BlogFilters): Observable<BlogPost[]> {
    let params = new HttpParams();
    if (filters?.searchTerm) params = params.set('search', filters.searchTerm);
    if (filters?.tags && filters.tags.length > 0) params = params.set('tagId', filters.tags[0]);

    return this.http.get<PaginatedResponse<any>>(`${this.apiUrl}`, { params }).pipe(
      map(res => res.data.map(mapBlogPost)),
      map(blogs => {
        let data = blogs;
        if (filters?.status) {
          data = data.filter(b => b.status === filters.status);
        }
        const sortBy = filters?.sortBy || 'latest';
        if (sortBy === 'mostLiked') data = data.sort((a, b) => b.likeCount - a.likeCount);
        else if (sortBy === 'mostViewed') data = data.sort((a, b) => b.viewCount - a.viewCount);
        else if (sortBy === 'trending') data = data.sort((a, b) => (b.likeCount + b.viewCount) - (a.likeCount + a.viewCount));
        else data = data.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        return data;
      })
    );
  }

  getBlogById(id: string): Observable<BlogPost> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
      map(res => mapBlogPost(res.data))
    );
  }

  getMyBlogs(authorId: string, status?: BlogStatus): Observable<BlogPost[]> {
    let params = new HttpParams();
    return this.http.get<PaginatedResponse<any>>(`${environment.apiBaseUrl}/my-content/blogs`, { params }).pipe(
      map(res => res.data.map(mapBlogPost)),
      map(blogs => status ? blogs.filter(b => b.status === status) : blogs)
    );
  }

  createBlog(request: CreateBlogRequest): Observable<BlogPost> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}`, {
      title: request.title,
      summary: request.summary,
      body: request.body,
      tagIds: request.tags.map(t => t.id)
    }).pipe(
      switchMap(res => {
        const created = mapBlogPost(res.data);
        if (request.status === 'published') {
          return this.publishBlog(created.id);
        }
        return this.getBlogById(created.id);
      })
    );
  }

  updateBlog(id: string, request: UpdateBlogRequest): Observable<BlogPost> {
    return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/${id}`, {
      title: request.title,
      summary: request.summary,
      body: request.body,
      tagIds: request.tags?.map(t => t.id)
    }).pipe(
      switchMap(() => {
        if (request.status === 'published') {
          return this.publishBlog(id);
        }
        if (request.status === 'draft') {
          return this.unpublishBlog(id);
        }
        return this.getBlogById(id);
      })
    );
  }

  deleteBlog(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getBlogComments(id: string): Observable<Comment[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/${id}/comments`).pipe(
      map(res => res.data.map(mapComment))
    );
  }

  addBlogComment(id: string, body: string): Observable<Comment> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/comments`, { body }).pipe(
      map(res => mapComment(res.data))
    );
  }

  likeBlog(id: string): Observable<BlogPost> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/like`, {}).pipe(
      switchMap(() => this.getBlogById(id))
    );
  }

  publishBlog(id: string): Observable<BlogPost> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/publish`, {}).pipe(
      map(res => mapBlogPost(res.data))
    );
  }

  unpublishBlog(id: string): Observable<BlogPost> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/${id}/unpublish`, {}).pipe(
      map(res => mapBlogPost(res.data))
    );
  }
}
