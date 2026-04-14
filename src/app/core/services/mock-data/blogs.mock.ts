import { BlogPost, BlogStatus } from '../../models';
import { MOCK_USERS } from './users.mock';
import { MOCK_TAGS } from './qa.mock';

export const MOCK_BLOGS: BlogPost[] = [
  {
    id: 'blog_1',
    title: 'Advanced Angular Performance Optimization Techniques',
    summary: 'Learn how to optimize your Angular applications for maximum performance with Ivy, lazy loading, and more.',
    body: 'Angular Ivy is a complete rewrite of the Angular compiler and runtime. It provides several benefits over View Engine including better performance, smaller bundle sizes, and faster compilation times...',
    tags: [MOCK_TAGS[0], MOCK_TAGS[6], MOCK_TAGS[1]],
    author: MOCK_USERS[0],
    createdAt: new Date('2024-04-01T09:00:00'),
    updatedAt: new Date('2024-04-08T10:30:00'),
    status: 'published' as BlogStatus,
    likeCount: 32,
    commentCount: 5,
    viewCount: 412,
    isFeatured: true,
    currentUserLiked: false
  },
  {
    id: 'blog_2',
    title: 'RxJS Operators: A Deep Dive',
    summary: 'Master the most important RxJS operators for building reactive applications with practical examples.',
    body: 'RxJS is a library for reactive programming using Observables, making it easier to compose asynchronous or callback-based code. In this article, we\'ll explore the most commonly used operators...',
    tags: [MOCK_TAGS[0], MOCK_TAGS[2]],
    author: MOCK_USERS[1],
    createdAt: new Date('2024-03-28T14:15:00'),
    updatedAt: new Date('2024-04-05T11:00:00'),
    status: 'published' as BlogStatus,
    likeCount: 28,
    commentCount: 8,
    viewCount: 356,
    isFeatured: true,
    currentUserLiked: false
  },
  {
    id: 'blog_3',
    title: 'CSS Grid vs Flexbox: When to Use Each',
    summary: 'Understand the differences between CSS Grid and Flexbox and learn when to use each layout method.',
    body: 'CSS Grid and Flexbox are two powerful layout tools in modern CSS. While they can sometimes be used for similar purposes, each has its own strengths and use cases...',
    tags: [MOCK_TAGS[5]],
    author: MOCK_USERS[2],
    createdAt: new Date('2024-03-25T10:00:00'),
    updatedAt: new Date('2024-04-02T15:30:00'),
    status: 'published' as BlogStatus,
    likeCount: 24,
    commentCount: 3,
    viewCount: 298,
    isFeatured: false,
    currentUserLiked: false
  },
  {
    id: 'blog_4',
    title: 'Docker and Kubernetes: Production Deployment Guide',
    summary: 'A comprehensive guide to containerizing applications with Docker and deploying them with Kubernetes.',
    body: 'Containerization has revolutionized the way we deploy applications. Docker provides an easy way to package applications and their dependencies...',
    tags: [MOCK_TAGS[9]],
    author: MOCK_USERS[6],
    createdAt: new Date('2024-03-22T08:30:00'),
    updatedAt: new Date('2024-04-03T09:00:00'),
    status: 'published' as BlogStatus,
    likeCount: 19,
    commentCount: 2,
    viewCount: 185,
    isFeatured: false,
    currentUserLiked: false
  },
  {
    id: 'blog_5',
    title: 'Securing Your Angular Application',
    summary: 'Best practices for securing Angular applications including authentication, authorization, and data protection.',
    body: 'Security is a critical aspect of application development. In this guide, we\'ll explore various techniques to secure your Angular applications...',
    tags: [MOCK_TAGS[0], MOCK_TAGS[7]],
    author: MOCK_USERS[0],
    createdAt: new Date('2024-03-20T13:45:00'),
    status: 'published' as BlogStatus,
    likeCount: 41,
    commentCount: 12,
    viewCount: 523,
    isFeatured: true,
    currentUserLiked: false
  }
];
