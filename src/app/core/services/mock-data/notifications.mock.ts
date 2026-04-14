import { Notification, NotificationType } from '../../models';
import { MOCK_USERS } from './users.mock';

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif_1',
    type: 'answer_to_question' as NotificationType,
    message: 'Bob Smith answered your question "How to implement authentication in Angular?"',
    entityType: 'answer',
    entityId: 'answer_1',
    relatedUser: MOCK_USERS[1],
    isRead: false,
    createdAt: new Date('2024-04-08T15:30:00'),
    actionUrl: '/questions/question_1#answer_1'
  },
  {
    id: 'notif_2',
    type: 'comment_on_question' as NotificationType,
    message: 'Carol Davis commented on your question',
    entityType: 'comment',
    entityId: 'comment_1',
    relatedUser: MOCK_USERS[2],
    isRead: false,
    createdAt: new Date('2024-04-08T14:15:00'),
    actionUrl: '/questions/question_1#comment_1'
  },
  {
    id: 'notif_3',
    type: 'upvote_question' as NotificationType,
    message: 'David Wilson upvoted your question',
    entityType: 'question',
    entityId: 'question_1',
    relatedUser: MOCK_USERS[3],
    isRead: true,
    createdAt: new Date('2024-04-08T12:00:00'),
    actionUrl: '/questions/question_1'
  },
  {
    id: 'notif_4',
    type: 'comment_on_answer' as NotificationType,
    message: 'Emma Brown commented on your answer',
    entityType: 'comment',
    entityId: 'comment_2',
    relatedUser: MOCK_USERS[4],
    isRead: true,
    createdAt: new Date('2024-04-07T16:45:00'),
    actionUrl: '/questions/question_1#answer_1'
  },
  {
    id: 'notif_5',
    type: 'comment_on_blog' as NotificationType,
    message: 'Frank Miller commented on your blog "Advanced Angular Performance"',
    entityType: 'comment',
    entityId: 'comment_3',
    relatedUser: MOCK_USERS[5],
    isRead: true,
    createdAt: new Date('2024-04-06T11:20:00'),
    actionUrl: '/blogs/blog_1'
  },
  {
    id: 'notif_6',
    type: 'mention' as NotificationType,
    message: 'Grace Lee mentioned you in a comment',
    entityType: 'comment',
    entityId: 'comment_4',
    relatedUser: MOCK_USERS[6],
    isRead: true,
    createdAt: new Date('2024-04-05T09:30:00'),
    actionUrl: '/questions/question_2'
  }
];
