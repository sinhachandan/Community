import { User } from '../../models';

export const MOCK_USERS: User[] = [
  {
    id: 'user_1',
    displayName: 'Alice Johnson',
    email: 'alice@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Alice+Johnson',
    bio: 'Senior developer passionate about Angular and TypeScript',
    role: 'admin',
    joinedAt: new Date('2023-01-15'),
    expertise: ['Angular', 'TypeScript', 'RxJS', 'Web Performance'],
    interests: ['Frontend', 'Architecture', 'Best Practices'],
    isActive: true
  },
  {
    id: 'user_2',
    displayName: 'Bob Smith',
    email: 'bob@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Bob+Smith',
    bio: 'Full-stack developer with 10+ years experience',
    role: 'moderator',
    joinedAt: new Date('2023-02-10'),
    expertise: ['Node.js', 'React', 'AWS', 'DevOps'],
    interests: ['Backend', 'Cloud', 'DevOps'],
    isActive: true
  },
  {
    id: 'user_3',
    displayName: 'Carol Davis',
    email: 'carol@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Carol+Davis',
    bio: 'UI/UX enthusiast and frontend developer',
    role: 'user',
    joinedAt: new Date('2023-03-05'),
    expertise: ['CSS', 'Vue.js', 'Design Systems', 'Accessibility'],
    interests: ['Frontend', 'Design', 'UX'],
    isActive: true
  },
  {
    id: 'user_4',
    displayName: 'David Wilson',
    email: 'david@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=David+Wilson',
    bio: 'Data scientist and machine learning engineer',
    role: 'user',
    joinedAt: new Date('2023-04-12'),
    expertise: ['Python', 'Machine Learning', 'Data Analysis'],
    interests: ['AI/ML', 'Data Science', 'Python'],
    isActive: true
  },
  {
    id: 'user_5',
    displayName: 'Emma Brown',
    email: 'emma@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Emma+Brown',
    bio: 'Mobile developer and React Native expert',
    role: 'user',
    joinedAt: new Date('2023-05-20'),
    expertise: ['React Native', 'iOS', 'Android', 'JavaScript'],
    interests: ['Mobile', 'React', 'Cross-platform'],
    isActive: true
  },
  {
    id: 'user_6',
    displayName: 'Frank Miller',
    email: 'frank@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Frank+Miller',
    bio: 'DevOps engineer and Kubernetes specialist',
    role: 'user',
    joinedAt: new Date('2023-06-08'),
    expertise: ['Kubernetes', 'Docker', 'CI/CD', 'Terraform'],
    interests: ['DevOps', 'Infrastructure', 'Automation'],
    isActive: true
  },
  {
    id: 'user_7',
    displayName: 'Grace Lee',
    email: 'grace@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Grace+Lee',
    bio: 'QA engineer and testing advocate',
    role: 'user',
    joinedAt: new Date('2023-07-15'),
    expertise: ['Testing', 'Selenium', 'Cypress', 'Jest'],
    interests: ['QA', 'Testing', 'Automation'],
    isActive: true
  },
  {
    id: 'user_8',
    displayName: 'Henry Chen',
    email: 'henry@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Henry+Chen',
    bio: 'Backend architect and Java specialist',
    role: 'user',
    joinedAt: new Date('2023-08-22'),
    expertise: ['Java', 'Spring Boot', 'Microservices', 'DDD'],
    interests: ['Backend', 'Architecture', 'Java'],
    isActive: true
  },
  {
    id: 'user_9',
    displayName: 'Iris Martinez',
    email: 'iris@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Iris+Martinez',
    bio: 'Security engineer and penetration tester',
    role: 'user',
    joinedAt: new Date('2023-09-10'),
    expertise: ['Security', 'Penetration Testing', 'OWASP'],
    interests: ['Security', 'DevSecOps', 'Compliance'],
    isActive: true
  },
  {
    id: 'user_10',
    displayName: 'Jack Thompson',
    email: 'jack@example.com',
    avatarUrl: 'https://ui-avatars.com/api/?name=Jack+Thompson',
    bio: 'Database administrator and SQL expert',
    role: 'user',
    joinedAt: new Date('2023-10-05'),
    expertise: ['PostgreSQL', 'MySQL', 'MongoDB', 'Performance Tuning'],
    interests: ['Database', 'SQL', 'Data'],
    isActive: true
  }
];
