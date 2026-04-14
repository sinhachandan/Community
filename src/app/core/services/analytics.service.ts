import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AnalyticsSummary, ApiResponse } from '../models';
import { environment } from '../../../environments/environment';
import { mapUser } from '../utils/api-mappers';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private readonly apiUrl = `${environment.apiBaseUrl}/analytics`;

  constructor(private http: HttpClient) {}

  getAnalyticsSummary(): Observable<AnalyticsSummary> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/summary`).pipe(
      map(res => {
        const data = res.data ?? {};
        const totals = data.totals ?? {};
        return {
          totalUsers: Number(totals.users ?? 0),
          activeUsersThisMonth: Number(data.activeUsersThisMonth ?? totals.users ?? 0),
          totalQuestions: Number(totals.questions ?? 0),
          totalAnswers: Number(totals.answers ?? 0),
          totalBlogs: Number(totals.blogs ?? 0),
          solvedRate: Number(data.solvedRate ?? 0),
          averageAnswersPerQuestion: Number(data.averageAnswersPerQuestion ?? 0),
          topContributors: Array.isArray(data.topContributors)
            ? data.topContributors.map((entry: any, idx: number) => ({
                user: mapUser(entry.user ?? entry),
                questionsAsked: Number(entry.questionsAsked ?? 0),
                answersProvided: Number(entry.answersProvided ?? 0),
                blogsPublished: Number(entry.blogsPublished ?? 0),
                reputationScore: Number(entry.reputationScore ?? 0),
                rank: Number(entry.rank ?? idx + 1)
              }))
            : [],
          flaggedContentCount: Number(totals.reports ?? 0),
          recentActivities: Array.isArray(data.recentActivities)
            ? data.recentActivities.map((a: any) => ({
                id: String(a.id ?? ''),
                type: (a.type ?? 'question').toLowerCase(),
                title: a.title ?? '',
                author: mapUser(a.author ?? {}),
                timestamp: new Date(a.timestamp ?? a.createdAt ?? Date.now()),
                entityId: String(a.entityId ?? a.id ?? '')
              }))
            : [],
          lastUpdated: new Date()
        } as AnalyticsSummary;
      })
    );
  }

  getTopContributors(limit: number = 5): Observable<any[]> {
    return this.getAnalyticsSummary().pipe(map(analytics => analytics.topContributors.slice(0, limit)));
  }

  getRecentActivities(limit: number = 10): Observable<any[]> {
    return this.getAnalyticsSummary().pipe(map(analytics => analytics.recentActivities.slice(0, limit)));
  }
}
