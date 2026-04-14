import { User } from './user.model';
import { Tag, Comment } from './qa.model';

export type BlogStatus = 'draft' | 'published' | 'archived';

export interface BlogPost {
  id: string;
  title: string;
  summary: string;
  body: string;
  tags: Tag[];
  author: User;
  createdAt: Date;
  updatedAt?: Date;
  status: BlogStatus;
  likeCount: number;
  commentCount: number;
  viewCount: number;
  isFeatured?: boolean;
  comments?: Comment[];
  currentUserLiked?: boolean;
}

export interface CreateBlogRequest {
  title: string;
  summary: string;
  body: string;
  tags: Tag[];
  status: BlogStatus;
}

export interface UpdateBlogRequest {
  title?: string;
  summary?: string;
  body?: string;
  tags?: Tag[];
  status?: BlogStatus;
}

export interface BlogFilters {
  status?: BlogStatus;
  tags?: string[];
  searchTerm?: string;
  authorId?: string;
  sortBy?: 'latest' | 'mostLiked' | 'mostViewed' | 'trending';
}
