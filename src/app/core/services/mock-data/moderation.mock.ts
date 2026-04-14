import { ReportCase, ReportStatus, ReportReason } from '../../models';
import { MOCK_USERS } from './users.mock';

export const MOCK_REPORTS: ReportCase[] = [
  {
    id: 'report_1',
    contentType: 'question',
    contentId: 'question_5',
    reason: 'spam' as ReportReason,
    description: 'This question appears to be promotional content',
    reportedBy: MOCK_USERS[3],
    status: 'pending' as ReportStatus,
    createdAt: new Date('2024-04-08T14:30:00')
  },
  {
    id: 'report_2',
    contentType: 'answer',
    contentId: 'answer_2',
    reason: 'offensive' as ReportReason,
    description: 'The language used in this answer is inappropriate',
    reportedBy: MOCK_USERS[4],
    status: 'reviewing' as ReportStatus,
    createdAt: new Date('2024-04-07T10:15:00'),
    handledBy: MOCK_USERS[0]
  },
  {
    id: 'report_3',
    contentType: 'blog',
    contentId: 'blog_3',
    reason: 'copyright' as ReportReason,
    description: 'This content appears to be copied from another source without attribution',
    reportedBy: MOCK_USERS[5],
    status: 'resolved' as ReportStatus,
    createdAt: new Date('2024-04-06T16:00:00'),
    resolvedAt: new Date('2024-04-08T12:00:00'),
    action: 'hidden',
    moderationNote: 'Content hidden pending author response',
    handledBy: MOCK_USERS[1]
  },
  {
    id: 'report_4',
    contentType: 'comment',
    contentId: 'comment_2',
    reason: 'abuse' as ReportReason,
    description: 'Abusive language directed at another user',
    reportedBy: MOCK_USERS[6],
    status: 'resolved' as ReportStatus,
    createdAt: new Date('2024-04-05T13:30:00'),
    resolvedAt: new Date('2024-04-07T09:00:00'),
    action: 'removed',
    moderationNote: 'Comment removed. User warned.',
    handledBy: MOCK_USERS[0]
  },
  {
    id: 'report_5',
    contentType: 'question',
    contentId: 'question_3',
    reason: 'duplicate' as ReportReason,
    description: 'This is a duplicate of question_2',
    reportedBy: MOCK_USERS[7],
    status: 'pending' as ReportStatus,
    createdAt: new Date('2024-04-04T11:45:00')
  }
];
