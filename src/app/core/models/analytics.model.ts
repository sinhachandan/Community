import { User } from './user.model';

export interface AnalyticsSummary {
  totalUsers: number;
  activeUsersThisMonth: number;
  totalQuestions: number;
  totalAnswers: number;
  totalBlogs: number;
  solvedRate: number;
  averageAnswersPerQuestion: number;
  topContributors: ContributorRank[];
  flaggedContentCount: number;
  recentActivities: ActivitySummary[];
  lastUpdated: Date;
}

export interface ContributorRank {
  user: User;
  questionsAsked: number;
  answersProvided: number;
  blogsPublished: number;
  reputationScore: number;
  rank: number;
}

export interface ActivitySummary {
  id: string;
  type: 'question' | 'answer' | 'blog' | 'comment';
  title: string;
  author: User;
  timestamp: Date;
  entityId: string;
}

export interface MetricCard {
  label: string;
  value: number | string;
  trend?: 'up' | 'down' | 'neutral';
  trendPercent?: number;
  icon?: string;
}

export interface DateRangeAnalytics {
  startDate: Date;
  endDate: Date;
  questionsCreated: number;
  answersCreated: number;
  blogsCreated: number;
  newUsers: number;
  totalEngagement: number;
}
