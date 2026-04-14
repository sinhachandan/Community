export type UserRole = 'user' | 'moderator' | 'admin';

export interface User {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  role: UserRole;
  joinedAt: Date;
  expertise?: string[];
  interests?: string[];
  isActive: boolean;
}

export interface UserProfile extends User {
  totalQuestions: number;
  totalAnswers: number;
  totalBlogs: number;
  reputationScore: number;
  lastActiveAt?: Date;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RegisterData extends AuthCredentials {
  displayName: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface PasswordResetData {
  token: string;
  newPassword: string;
  confirmPassword: string;
}
