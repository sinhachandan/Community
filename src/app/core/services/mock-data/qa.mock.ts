import { Tag, Question, Answer, Comment } from '../../models';
import { MOCK_USERS } from './users.mock';

export const MOCK_TAGS: Tag[] = [
  { id: 'tag_1', name: 'Angular', slug: 'angular', description: 'Angular framework discussions', usageCount: 4 },
  { id: 'tag_2', name: 'TypeScript', slug: 'typescript', description: 'TypeScript language', usageCount: 2 },
  { id: 'tag_3', name: 'RxJS', slug: 'rxjs', description: 'Reactive programming with RxJS', usageCount: 2 },
  { id: 'tag_4', name: 'React', slug: 'react', description: 'React framework', usageCount: 0 },
  { id: 'tag_5', name: 'Node.js', slug: 'node-js', description: 'Node.js runtime', usageCount: 1 },
  { id: 'tag_6', name: 'CSS', slug: 'css', description: 'Cascading Style Sheets', usageCount: 0 },
  { id: 'tag_7', name: 'Performance', slug: 'performance', description: 'Performance optimization', usageCount: 2 },
  { id: 'tag_8', name: 'Security', slug: 'security', description: 'Security best practices', usageCount: 0 },
  { id: 'tag_9', name: 'Testing', slug: 'testing', description: 'Unit and integration testing', usageCount: 1 },
  { id: 'tag_10', name: 'DevOps', slug: 'devops', description: 'DevOps practices', usageCount: 0 },
  { id: 'tag_11', name: 'Architecture', slug: 'architecture', description: 'Software architecture', usageCount: 0 },
  { id: 'tag_12', name: 'Database', slug: 'database', description: 'Database topics', usageCount: 1 },
  { id: 'tag_13', name: 'Debugging', slug: 'debugging', description: 'Debugging techniques', usageCount: 0 },
  { id: 'tag_14', name: 'Accessibility', slug: 'accessibility', description: 'Web accessibility', usageCount: 0 },
  { id: 'tag_15', name: 'Best Practices', slug: 'best-practices', description: 'Coding best practices', usageCount: 0 }
];

export const MOCK_COMMENTS: Comment[] = [
  {
    id: 'comment_1',
    body: 'Great explanation! This helped me understand the concept better.',
    author: MOCK_USERS[1],
    createdAt: new Date('2024-04-08T14:30:00')
  },
  {
    id: 'comment_2',
    body: 'Could you provide more examples? I need better clarification.',
    author: MOCK_USERS[2],
    createdAt: new Date('2024-04-08T15:00:00')
  },
  {
    id: 'comment_3',
    body: 'This is exactly what I was looking for. Thank you!',
    author: MOCK_USERS[3],
    createdAt: new Date('2024-04-08T16:15:00')
  }
];

export const MOCK_ANSWERS: Answer[] = [
  {
    id: 'answer_1',
    questionId: 'question_1',
    body: 'You can use the Angular HttpClient with interceptors to handle authentication. Here\'s a common pattern:\n\n1. Create an HTTP interceptor\n2. Add it to the HttpClientModule providers\n3. Use it to automatically add auth tokens to requests\n\nThis approach keeps your components clean and ensures all HTTP calls are intercepted.',
    author: MOCK_USERS[0],
    createdAt: new Date('2024-04-08T12:00:00'),
    voteCount: 5,
    isAccepted: true,
    comments: [MOCK_COMMENTS[0]],
    currentUserVote: null
  },
  {
    id: 'answer_2',
    questionId: 'question_1',
    body: 'Another approach is using guards for route protection. You can create an AuthGuard that checks if the user is authenticated before allowing access to protected routes.',
    author: MOCK_USERS[1],
    createdAt: new Date('2024-04-08T13:30:00'),
    voteCount: 3,
    isAccepted: false,
    comments: [MOCK_COMMENTS[1]],
    currentUserVote: null
  },
  {
    id: 'answer_3',
    questionId: 'question_2',
    body: 'Consider using RxJS operators like debounceTime() and distinctUntilChanged() to optimize your search. This will reduce the number of API calls significantly.',
    author: MOCK_USERS[0],
    createdAt: new Date('2024-04-07T10:00:00'),
    voteCount: 8,
    isAccepted: true,
    comments: [],
    currentUserVote: null
  }
];

export const MOCK_QUESTIONS: Question[] = [
  {
    id: 'question_1',
    title: 'How to implement authentication in Angular applications?',
    body: 'I\'m building an Angular application and need to implement user authentication. What are the best practices for handling login, storing tokens, and protecting routes? Should I use guards, interceptors, or both?',
    tags: [MOCK_TAGS[0], MOCK_TAGS[1], MOCK_TAGS[4]],
    author: MOCK_USERS[2],
    createdAt: new Date('2024-04-08T10:00:00'),
    updatedAt: new Date('2024-04-08T11:00:00'),
    voteCount: 12,
    answerCount: 2,
    isSolved: true,
    acceptedAnswerId: 'answer_1',
    comments: [MOCK_COMMENTS[2]],
    views: 156,
    currentUserVote: null
  },
  {
    id: 'question_2',
    title: 'Best way to handle real-time search with RxJS',
    body: 'I want to implement a search feature in my Angular app that makes API calls as the user types. What are the best RxJS operators to use for this? I want to avoid making too many requests to the server.',
    tags: [MOCK_TAGS[0], MOCK_TAGS[2], MOCK_TAGS[6]],
    author: MOCK_USERS[3],
    createdAt: new Date('2024-04-07T09:00:00'),
    updatedAt: new Date('2024-04-07T14:00:00'),
    voteCount: 8,
    answerCount: 1,
    isSolved: true,
    acceptedAnswerId: 'answer_3',
    comments: [],
    views: 89,
    currentUserVote: null
  },
  {
    id: 'question_3',
    title: 'TypeScript strict mode: benefits and drawbacks',
    body: 'I\'m considering enabling strict mode in TypeScript for my new project. What are the real benefits? Does it slow down development? Are there any cases where I shouldn\'t use it?',
    tags: [MOCK_TAGS[1], MOCK_TAGS[11]],
    author: MOCK_USERS[4],
    createdAt: new Date('2024-04-06T14:30:00'),
    voteCount: 15,
    answerCount: 0,
    isSolved: false,
    comments: [],
    views: 203,
    currentUserVote: null
  },
  {
    id: 'question_4',
    title: 'Lazy loading modules in Angular standalone',
    body: 'I\'m using Angular with standalone components. How do I implement lazy loading for feature modules? Is the approach different from traditional NgModule-based lazy loading?',
    tags: [MOCK_TAGS[0], MOCK_TAGS[6]],
    author: MOCK_USERS[5],
    createdAt: new Date('2024-04-05T11:00:00'),
    voteCount: 7,
    answerCount: 1,
    isSolved: false,
    comments: [],
    views: 72,
    currentUserVote: null
  },
  {
    id: 'question_5',
    title: 'Testing async observables in Angular',
    body: 'I\'m having trouble writing unit tests for components that use async operations with observables. What\'s the best approach to test observable subscriptions and async data loading?',
    tags: [MOCK_TAGS[0], MOCK_TAGS[2], MOCK_TAGS[8]],
    author: MOCK_USERS[6],
    createdAt: new Date('2024-04-04T16:45:00'),
    voteCount: 9,
    answerCount: 2,
    isSolved: false,
    comments: [],
    views: 134,
    currentUserVote: null
  }
];
