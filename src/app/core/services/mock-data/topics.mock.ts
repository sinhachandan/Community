import { Topic } from '../../models';
import { MOCK_TAGS } from './qa.mock';

export const MOCK_TOPICS: Topic[] = [
  {
    id: 'topic_1',
    name: 'Angular Development',
    slug: 'angular-development',
    description: 'Questions and discussions about Angular framework, components, services, and best practices.',
    tagIds: [MOCK_TAGS[0].id, MOCK_TAGS[1].id, MOCK_TAGS[2].id],
    questionsCount: 142,
    blogsCount: 28
  },
  {
    id: 'topic_2',
    name: 'TypeScript',
    slug: 'typescript',
    description: 'TypeScript language features, type system, and advanced patterns.',
    tagIds: [MOCK_TAGS[1].id],
    questionsCount: 98,
    blogsCount: 15
  },
  {
    id: 'topic_3',
    name: 'Web Performance',
    slug: 'web-performance',
    description: 'Performance optimization techniques for web applications including bundling, lazy loading, and caching.',
    tagIds: [MOCK_TAGS[6].id, MOCK_TAGS[0].id, MOCK_TAGS[3].id],
    questionsCount: 67,
    blogsCount: 12
  },
  {
    id: 'topic_4',
    name: 'DevOps & Deployment',
    slug: 'devops-deployment',
    description: 'CI/CD, containerization, infrastructure, and deployment strategies.',
    tagIds: [MOCK_TAGS[9].id],
    questionsCount: 54,
    blogsCount: 10
  },
  {
    id: 'topic_5',
    name: 'Web Security',
    slug: 'web-security',
    description: 'Security best practices, vulnerabilities, and secure coding techniques.',
    tagIds: [MOCK_TAGS[7].id, MOCK_TAGS[0].id],
    questionsCount: 43,
    blogsCount: 9
  }
];
