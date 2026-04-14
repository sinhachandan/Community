import { AnalyticsSummary, ContributorRank, ActivitySummary } from '../../models';
import { MOCK_USERS } from './users.mock';

export function generateAnalyticsSummary(): AnalyticsSummary {
  const topContributors: ContributorRank[] = [
    {
      user: MOCK_USERS[0],
      questionsAsked: 12,
      answersProvided: 45,
      blogsPublished: 8,
      reputationScore: 1250,
      rank: 1
    },
    {
      user: MOCK_USERS[1],
      questionsAsked: 8,
      answersProvided: 32,
      blogsPublished: 5,
      reputationScore: 980,
      rank: 2
    },
    {
      user: MOCK_USERS[2],
      questionsAsked: 15,
      answersProvided: 28,
      blogsPublished: 6,
      reputationScore: 920,
      rank: 3
    },
    {
      user: MOCK_USERS[3],
      questionsAsked: 20,
      answersProvided: 18,
      blogsPublished: 3,
      reputationScore: 750,
      rank: 4
    },
    {
      user: MOCK_USERS[4],
      questionsAsked: 14,
      answersProvided: 22,
      blogsPublished: 4,
      reputationScore: 680,
      rank: 5
    }
  ];

  const recentActivities: ActivitySummary[] = [
    {
      id: 'activity_1',
      type: 'question',
      title: 'How to implement authentication?',
      author: MOCK_USERS[2],
      timestamp: new Date('2024-04-08T10:00:00'),
      entityId: 'question_1'
    },
    {
      id: 'activity_2',
      type: 'answer',
      title: 'Advanced Angular Performance Optimization',
      author: MOCK_USERS[0],
      timestamp: new Date('2024-04-08T09:30:00'),
      entityId: 'answer_1'
    },
    {
      id: 'activity_3',
      type: 'blog',
      title: 'Advanced Angular Performance Optimization Techniques',
      author: MOCK_USERS[0],
      timestamp: new Date('2024-04-01T09:00:00'),
      entityId: 'blog_1'
    }
  ];

  return {
    totalUsers: 1250,
    activeUsersThisMonth: 456,
    totalQuestions: 3420,
    totalAnswers: 8765,
    totalBlogs: 234,
    solvedRate: 0.78,
    averageAnswersPerQuestion: 2.56,
    topContributors,
    flaggedContentCount: 12,
    recentActivities,
    lastUpdated: new Date()
  };
}
