import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ReportCase, CreateReportRequest, ModerationReviewRequest, ReportStatus, ApiResponse, PaginatedResponse } from '../models';
import { mapReportCase } from '../utils/api-mappers';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ModerationService {
  private readonly reportsUrl = `${environment.apiBaseUrl}/reports`;
  private readonly moderationUrl = `${environment.apiBaseUrl}/moderation`;

  constructor(private http: HttpClient) {}

  getReports(status?: ReportStatus): Observable<ReportCase[]> {
    let params = new HttpParams();
    if (status) {
      const statusMap: Record<ReportStatus, string> = {
        pending: 'OPEN',
        reviewing: 'IN_REVIEW',
        resolved: 'RESOLVED',
        dismissed: 'DISMISSED'
      };
      params = params.set('status', statusMap[status]);
    }
    return this.http.get<PaginatedResponse<any>>(`${this.moderationUrl}/queue`, { params }).pipe(
      map(res => res.data.map(mapReportCase))
    );
  }

  getReportById(id: string): Observable<ReportCase> {
    return this.http.get<ApiResponse<any>>(`${this.moderationUrl}/reports/${id}`).pipe(
      map(res => mapReportCase(res.data))
    );
  }

  createReport(request: CreateReportRequest): Observable<ReportCase> {
    return this.http.post<ApiResponse<any>>(this.reportsUrl, {
      contentType: request.contentType.toUpperCase(),
      contentId: request.contentId,
      reason: request.reason.toUpperCase(),
      details: request.description
    }).pipe(
      map(res => mapReportCase(res.data))
    );
  }

  reviewReport(id: string, request: ModerationReviewRequest): Observable<ReportCase> {
    const actionMap: Record<string, string> = {
      no_action: 'NO_ACTION',
      hidden: 'HIDE_CONTENT',
      removed: 'REMOVE_CONTENT',
      warning: 'ADD_NOTE',
      suspended: 'ADD_NOTE'
    };
    return this.http.patch<ApiResponse<any>>(`${this.moderationUrl}/reports/${id}/status`, {
      status: 'RESOLVED',
      actionType: actionMap[request.action] ?? 'NO_ACTION',
      note: request.note
    }).pipe(
      map(res => mapReportCase(res.data))
    );
  }

  getPendingReportsCount(): Observable<number> {
    return this.getReports('pending').pipe(map(reports => reports.length));
  }
}
