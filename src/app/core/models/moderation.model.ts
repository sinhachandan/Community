import { User } from './user.model';
import { EntityType } from './notification.model';

export type ReportReason =
  | 'spam'
  | 'abuse'
  | 'duplicate'
  | 'irrelevant'
  | 'offensive'
  | 'copyright'
  | 'other';

export type ReportStatus = 'pending' | 'reviewing' | 'resolved' | 'dismissed';

export type ModerationAction = 'no_action' | 'hidden' | 'removed' | 'warning' | 'suspended';

export interface ReportCase {
  id: string;
  contentType: EntityType;
  contentId: string;
  reason: ReportReason;
  description: string;
  reportedBy: User;
  status: ReportStatus;
  createdAt: Date;
  resolvedAt?: Date;
  moderationNote?: string;
  action?: ModerationAction;
  handledBy?: User;
}

export interface CreateReportRequest {
  contentType: EntityType;
  contentId: string;
  reason: ReportReason;
  description: string;
}

export interface ModerationReviewRequest {
  action: ModerationAction;
  note?: string;
}

export interface ModerationStatistics {
  totalReports: number;
  pendingReports: number;
  resolvedToday: number;
  averageResolutionTime: number;
}
