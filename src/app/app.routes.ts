import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards';
import { GuestOnlyGuard } from './core/guards';
import { RoleGuard } from './core/guards';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'login', canActivate: [GuestOnlyGuard], loadComponent: () => import('./features/auth/login-page/login-page.component').then(m => m.LoginPageComponent) },
  { path: 'register', canActivate: [GuestOnlyGuard], loadComponent: () => import('./features/auth/register-page/register-page.component').then(m => m.RegisterPageComponent) },
  { path: 'forgot-password', canActivate: [GuestOnlyGuard], loadComponent: () => import('./features/auth/forgot-password-page/forgot-password-page.component').then(m => m.ForgotPasswordPageComponent) },
  { path: 'home', loadComponent: () => import('./features/home/home-page/home-page.component').then(m => m.HomePageComponent) },
  {
    path: 'questions',
    children: [
      { path: '', loadComponent: () => import('./features/qa/questions-list-page/questions-list-page.component').then(m => m.QuestionsListPageComponent) },
      { path: 'ask', canActivate: [AuthGuard], loadComponent: () => import('./features/qa/ask-question-page/ask-question-page.component').then(m => m.AskQuestionPageComponent) },
      { path: ':id', loadComponent: () => import('./features/qa/question-detail-page/question-detail-page.component').then(m => m.QuestionDetailPageComponent) }
    ]
  },
  {
    path: 'blogs',
    children: [
      { path: '', loadComponent: () => import('./features/blogs/blogs-list-page/blogs-list-page.component').then(m => m.BlogsListPageComponent) },
      { path: 'new', canActivate: [AuthGuard], loadComponent: () => import('./features/blogs/blog-editor-page/blog-editor-page.component').then(m => m.BlogEditorPageComponent) },
      { path: ':id', loadComponent: () => import('./features/blogs/blog-detail-page/blog-detail-page.component').then(m => m.BlogDetailPageComponent) },
      { path: ':id/edit', canActivate: [AuthGuard], loadComponent: () => import('./features/blogs/blog-editor-page/blog-editor-page.component').then(m => m.BlogEditorPageComponent) }
    ]
  },
  {
    path: 'tags',
    children: [
      { path: '', loadComponent: () => import('./features/tags/tags-list-page/tags-list-page.component').then(m => m.TagsListPageComponent) },
      { path: ':slug', loadComponent: () => import('./features/tags/tag-detail-page/tag-detail-page.component').then(m => m.TagDetailPageComponent) }
    ]
  },
  {
    path: 'topics',
    children: [
      { path: '', loadComponent: () => import('./features/topics/topics-list-page/topics-list-page.component').then(m => m.TopicsListPageComponent) },
      { path: ':slug', loadComponent: () => import('./features/topics/topic-detail-page/topic-detail-page.component').then(m => m.TopicDetailPageComponent) }
    ]
  },
  { path: 'search', loadComponent: () => import('./features/search/search-results-page/search-results-page.component').then(m => m.SearchResultsPageComponent) },
  { path: 'notifications', canActivate: [AuthGuard], loadComponent: () => import('./features/notifications/notifications-page/notifications-page.component').then(m => m.NotificationsPageComponent) },
  {
    path: 'profile',
    canActivate: [AuthGuard],
    children: [
      { path: '', loadComponent: () => import('./features/profile/profile-page/profile-page.component').then(m => m.ProfilePageComponent) },
      { path: 'edit', loadComponent: () => import('./features/profile/edit-profile-page/edit-profile-page.component').then(m => m.EditProfilePageComponent) }
    ]
  },
  { path: 'my-content', canActivate: [AuthGuard], loadComponent: () => import('./features/profile/my-content-page/my-content-page.component').then(m => m.MyContentPageComponent) },
  {
    path: 'settings',
    canActivate: [AuthGuard],
    children: [
      { path: 'notifications', loadComponent: () => import('./features/settings/notification-settings-page/notification-settings-page.component').then(m => m.NotificationSettingsPageComponent) }
    ]
  },
  {
    path: 'moderation',
    canActivate: [RoleGuard(['moderator', 'admin'])],
    loadComponent: () => import('./features/moderation/moderation-queue-page/moderation-queue-page.component').then(m => m.ModerationQueuePageComponent)
  },
  {
    path: 'admin',
    canActivate: [RoleGuard(['admin'])],
    children: [
      { path: 'users', loadComponent: () => import('./features/admin/user-management-page/user-management-page.component').then(m => m.UserManagementPageComponent) },
      { path: 'tags', loadComponent: () => import('./features/admin/tag-management-page/tag-management-page.component').then(m => m.TagManagementPageComponent) }
    ]
  },
  {
    path: 'analytics',
    canActivate: [RoleGuard(['admin', 'moderator'])],
    loadComponent: () => import('./features/analytics/analytics-dashboard-page/analytics-dashboard-page.component').then(m => m.AnalyticsDashboardPageComponent)
  },
  { path: '**', redirectTo: '/home' }
];
