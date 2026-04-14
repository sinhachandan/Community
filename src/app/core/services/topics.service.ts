import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Topic, ApiResponse, PaginatedResponse, Question, BlogPost } from '../models';
import { mapBlogPost, mapQuestion, mapTag, mapTopic } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';
import { TagWithCounts } from './tags.service';

export interface HomeFeedData {
  latestQuestions: Question[];
  latestBlogs: BlogPost[];
  topTags: TagWithCounts[];
  topics: Topic[];
}

@Injectable({
  providedIn: 'root'
})
export class TopicsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/topics`;
  private readonly homeUrl = `${environment.apiBaseUrl}/home`;

  constructor(private http: HttpClient) {}

  getTopics(): Observable<Topic[]> {
    return this.http.get<PaginatedResponse<any>>(`${this.apiUrl}`).pipe(
      map(res => res.data.map(mapTopic))
    );
  }

  getTopicBySlug(slug: string): Observable<Topic> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${slug}`).pipe(
      map(res => mapTopic(res.data))
    );
  }

  getTopicById(id: string): Observable<Topic> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
      map(res => mapTopic(res.data))
    );
  }

  getHomeFeed(): Observable<HomeFeedData> {
    return this.http.get<ApiResponse<any>>(this.homeUrl).pipe(
      map(res => {
        const data = res.data ?? {};
        const tags = (Array.isArray(data.popularTags) ? data.popularTags : Array.isArray(data.topTags) ? data.topTags : []).map((t: any) => ({
          ...mapTag(t),
          questionCount: Number(t.questionCount ?? 0),
          blogCount: Number(t.blogCount ?? 0),
          totalCount: Number(t.totalCount ?? Number(t.questionCount ?? 0) + Number(t.blogCount ?? 0))
        })) as TagWithCounts[];

        return {
          latestQuestions: (Array.isArray(data.latestQuestions) ? data.latestQuestions : []).map(mapQuestion),
          latestBlogs: (Array.isArray(data.latestBlogs) ? data.latestBlogs : []).map(mapBlogPost),
          topTags: tags,
          topics: (Array.isArray(data.popularTopics) ? data.popularTopics : Array.isArray(data.topics) ? data.topics : []).map(mapTopic)
        };
      })
    );
  }
}
