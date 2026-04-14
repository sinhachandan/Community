import { Answer, BlogPost, Comment, Notification, ReportCase, Tag, Topic, User, Question } from '../models';
import { UserRole } from '../models/user.model';
import { BlogStatus } from '../models/blog.model';
import { ReportStatus, ModerationAction, ReportReason } from '../models/moderation.model';
import { NotificationType, EntityType } from '../models/notification.model';

const toDate = (value: unknown): Date => {
  if (!value) return new Date();
  return value instanceof Date ? value : new Date(String(value));
};

export const mapUserRole = (role: unknown): UserRole => {
  const normalized = String(role || '').toUpperCase();
  if (normalized === 'ADMIN') return 'admin';
  if (normalized === 'MODERATOR') return 'moderator';
  return 'user';
};

export const mapUser = (dto: any): User => ({
  id: String(dto?.id ?? ''),
  displayName: dto?.displayName ?? dto?.name ?? 'Unknown User',
  email: dto?.email ?? '',
  avatarUrl: dto?.avatarUrl ?? undefined,
  bio: dto?.bio ?? undefined,
  role: mapUserRole(dto?.role),
  joinedAt: toDate(dto?.createdAt ?? dto?.joinedAt),
  expertise: Array.isArray(dto?.expertise) ? dto.expertise : [],
  interests: Array.isArray(dto?.interests) ? dto.interests : [],
  isActive: dto?.status ? dto.status === 'ACTIVE' : dto?.isActive !== false
});

export const mapTag = (dto: any): Tag => ({
  id: String(dto?.id ?? ''),
  name: dto?.name ?? '',
  slug: dto?.slug ?? '',
  description: dto?.description ?? undefined,
  usageCount: Number(dto?.usageCount ?? dto?.totalCount ?? 0)
});

export const mapTopic = (dto: any): Topic => ({
  id: String(dto?.id ?? ''),
  name: dto?.name ?? '',
  slug: dto?.slug ?? '',
  description: dto?.description ?? '',
  tagIds: Array.isArray(dto?.tagIds)
    ? dto.tagIds
    : Array.isArray(dto?.tags)
      ? dto.tags.map((t: any) => String(t?.id ?? t))
      : [],
  questionsCount: Number(dto?.questionsCount ?? dto?.questionCount ?? 0),
  blogsCount: Number(dto?.blogsCount ?? dto?.blogCount ?? 0)
});

export const mapComment = (dto: any): Comment => ({
  id: String(dto?.id ?? ''),
  body: dto?.body ?? '',
  author: mapUser(dto?.author ?? {}),
  createdAt: toDate(dto?.createdAt),
  updatedAt: dto?.updatedAt ? toDate(dto.updatedAt) : undefined
});

export const mapAnswer = (dto: any): Answer => ({
  id: String(dto?.id ?? ''),
  questionId: String(dto?.questionId ?? ''),
  body: dto?.body ?? '',
  author: mapUser(dto?.author ?? {}),
  createdAt: toDate(dto?.createdAt),
  updatedAt: dto?.updatedAt ? toDate(dto.updatedAt) : undefined,
  voteCount: Number(dto?.voteCount ?? 0),
  isAccepted: Boolean(dto?.isAccepted),
  comments: Array.isArray(dto?.comments) ? dto.comments.map(mapComment) : [],
  currentUserVote: dto?.currentUserVote === 'UP' ? 'up' : dto?.currentUserVote === 'DOWN' ? 'down' : null
});

export const mapQuestion = (dto: any): Question => ({
  id: String(dto?.id ?? ''),
  title: dto?.title ?? '',
  body: dto?.body ?? '',
  tags: Array.isArray(dto?.tags) ? dto.tags.map(mapTag) : [],
  topicId: dto?.topicId ?? undefined,
  author: mapUser(dto?.author ?? {}),
  createdAt: toDate(dto?.createdAt),
  updatedAt: dto?.updatedAt ? toDate(dto.updatedAt) : undefined,
  voteCount: Number(dto?.voteCount ?? 0),
  answerCount: Number(dto?.answerCount ?? 0),
  isSolved: Boolean(dto?.isSolved),
  acceptedAnswerId: dto?.acceptedAnswerId ?? undefined,
  comments: Array.isArray(dto?.comments) ? dto.comments.map(mapComment) : [],
  views: Number(dto?.viewCount ?? dto?.views ?? 0),
  currentUserVote: dto?.currentUserVote === 'UP' ? 'up' : dto?.currentUserVote === 'DOWN' ? 'down' : null
});

const mapBlogStatus = (status: unknown): BlogStatus => {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'PUBLISHED') return 'published';
  if (normalized === 'ARCHIVED') return 'archived';
  return 'draft';
};

export const mapBlogPost = (dto: any): BlogPost => ({
  id: String(dto?.id ?? ''),
  title: dto?.title ?? '',
  summary: dto?.summary ?? '',
  body: dto?.body ?? '',
  tags: Array.isArray(dto?.tags) ? dto.tags.map(mapTag) : [],
  author: mapUser(dto?.author ?? {}),
  createdAt: toDate(dto?.createdAt),
  updatedAt: dto?.updatedAt ? toDate(dto.updatedAt) : undefined,
  status: mapBlogStatus(dto?.status),
  likeCount: Number(dto?.likeCount ?? 0),
  commentCount: Number(dto?.commentCount ?? 0),
  viewCount: Number(dto?.viewCount ?? 0),
  isFeatured: Boolean(dto?.isFeatured),
  comments: Array.isArray(dto?.comments) ? dto.comments.map(mapComment) : [],
  currentUserLiked: Boolean(dto?.currentUserLiked)
});

const mapNotificationType = (type: unknown): NotificationType => {
  const normalized = String(type || '').toUpperCase();
  if (normalized === 'ANSWER_ON_MY_QUESTION') return 'answer_to_question';
  if (normalized === 'COMMENT_ON_MY_QUESTION') return 'comment_on_question';
  if (normalized === 'COMMENT_ON_MY_ANSWER') return 'comment_on_answer';
  if (normalized === 'COMMENT_ON_MY_BLOG') return 'comment_on_blog';
  if (normalized === 'MENTION') return 'mention';
  if (normalized === 'ACCEPTED_ANSWER_ON_MY_QUESTION') return 'accepted_answer';
  if (normalized === 'UPVOTE_QUESTION') return 'upvote_question';
  if (normalized === 'UPVOTE_BLOG') return 'upvote_blog';
  return 'mention';
};

const mapEntityType = (value: unknown): EntityType => {
  const normalized = String(value || '').toUpperCase();
  if (normalized === 'QUESTION') return 'question';
  if (normalized === 'ANSWER') return 'answer';
  if (normalized === 'BLOG') return 'blog';
  return 'comment';
};

export const mapNotification = (dto: any): Notification => ({
  id: String(dto?.id ?? ''),
  type: mapNotificationType(dto?.type),
  message: dto?.message ?? 'New activity',
  entityType: mapEntityType(dto?.entityType),
  entityId: String(dto?.entityId ?? ''),
  relatedUser: dto?.relatedUser ? mapUser(dto.relatedUser) : undefined,
  isRead: Boolean(dto?.isRead),
  createdAt: toDate(dto?.createdAt),
  actionUrl: dto?.actionUrl ?? undefined
});

const mapReportStatus = (status: unknown): ReportStatus => {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'IN_REVIEW') return 'reviewing';
  if (normalized === 'RESOLVED') return 'resolved';
  if (normalized === 'DISMISSED') return 'dismissed';
  return 'pending';
};

const mapReportReason = (reason: unknown): ReportReason => {
  const normalized = String(reason || '').toLowerCase();
  if (normalized === 'spam' || normalized === 'abuse' || normalized === 'duplicate' || normalized === 'irrelevant' || normalized === 'other') {
    return normalized as ReportReason;
  }
  return 'other';
};

const mapModerationAction = (action: unknown): ModerationAction => {
  const normalized = String(action || '').toUpperCase();
  if (normalized === 'HIDE_CONTENT') return 'hidden';
  if (normalized === 'REMOVE_CONTENT') return 'removed';
  if (normalized === 'ADD_NOTE') return 'no_action';
  if (normalized === 'WARN_USER' || normalized === 'WARNING') return 'warning';
  if (normalized === 'SUSPEND_USER' || normalized === 'SUSPENDED') return 'suspended';
  return 'no_action';
};

export const mapReportCase = (dto: any): ReportCase => ({
  id: String(dto?.id ?? ''),
  contentType: mapEntityType(dto?.contentType),
  contentId: String(dto?.contentId ?? ''),
  reason: mapReportReason(dto?.reason),
  description: dto?.details ?? dto?.description ?? '',
  reportedBy: mapUser(dto?.reportedBy ?? dto?.author ?? {}),
  status: mapReportStatus(dto?.status),
  createdAt: toDate(dto?.createdAt),
  resolvedAt: dto?.resolvedAt ? toDate(dto.resolvedAt) : undefined,
  moderationNote: dto?.moderationNote ?? dto?.note ?? undefined,
  action: dto?.action ? mapModerationAction(dto.action) : undefined,
  handledBy: dto?.handledBy ? mapUser(dto.handledBy) : undefined
});
