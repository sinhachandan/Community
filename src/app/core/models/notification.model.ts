import { User } from './user.model';

export type NotificationType =
  | 'answer_to_question'
  | 'comment_on_question'
  | 'comment_on_answer'
  | 'comment_on_blog'
  | 'mention'
  | 'accepted_answer'
  | 'upvote_question'
  | 'upvote_blog';

export type EntityType = 'question' | 'answer' | 'blog' | 'comment';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  entityType: EntityType;
  entityId: string;
  relatedUser?: User;
  isRead: boolean;
  createdAt: Date;
  actionUrl?: string;
}

export interface NotificationPreference {
  userId: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
  commentAlerts: boolean;
  answerAlerts: boolean;
  mentionAlerts: boolean;
  upvoteAlerts: boolean;
  digestFrequency: 'instant' | 'daily' | 'weekly' | 'never';
}

export interface NotificationSettings extends NotificationPreference {}
