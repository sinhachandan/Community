import { User } from './user.model';

export interface Tag {
  id: string;
  name: string;
  slug: string;
  description?: string;
  usageCount: number;
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string;
  tagIds: string[];
  questionsCount: number;
  blogsCount: number;
}

export interface Comment {
  id: string;
  body: string;
  author: User;
  createdAt: Date;
  updatedAt?: Date;
}

export interface Answer {
  id: string;
  questionId: string;
  body: string;
  author: User;
  createdAt: Date;
  updatedAt?: Date;
  voteCount: number;
  isAccepted: boolean;
  comments: Comment[];
  currentUserVote?: 'up' | 'down' | null;
}

export interface Question {
  id: string;
  title: string;
  body: string;
  tags: Tag[];
  topicId?: string;
  author: User;
  createdAt: Date;
  updatedAt?: Date;
  voteCount: number;
  answerCount: number;
  isSolved: boolean;
  acceptedAnswerId?: string;
  comments: Comment[];
  views: number;
  currentUserVote?: 'up' | 'down' | null;
}

export interface CreateQuestionRequest {
  title: string;
  body: string;
  tags: Tag[];
  topicId?: string;
}

export interface UpdateQuestionRequest {
  title?: string;
  body?: string;
  tags?: Tag[];
}

export interface CreateAnswerRequest {
  body: string;
}

export interface UpdateAnswerRequest {
  body: string;
}

export interface CreateCommentRequest {
  body: string;
}

export interface QuestionFilters {
  solved?: boolean;
  tags?: string[];
  sortBy?: 'latest' | 'mostVoted' | 'unanswered' | 'trending';
  searchTerm?: string;
  topicId?: string;
}
