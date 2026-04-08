import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import HomePage from './pages/index';
import { ProtectedRoute } from './lib/auth/auth-client';

const isDevelopment = import.meta.env.MODE === 'development';
const NotFoundPage = isDevelopment
  ? lazy(() => import('../dev-tools/src/PageNotFound'))
  : lazy(() => import('./pages/_404'));

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const SignupPage = lazy(() => import('./pages/auth/SignupPage'));
const OnboardingPage = lazy(() => import('./pages/onboarding/OnboardingPage'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const CreateGoalPage = lazy(() => import('./pages/goals/CreateGoalPage'));
const CheckinPage = lazy(() => import('./pages/goals/CheckinPage'));
const PodsPage = lazy(() => import('./pages/pods/PodsPage'));
const PodDetailPage = lazy(() => import('./pages/pods/PodDetailPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const WalletPage = lazy(() => import('./pages/wallet/WalletPage'));

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    path: '/onboarding',
    element: <ProtectedRoute><OnboardingPage /></ProtectedRoute>,
  },
  {
    path: '/dashboard',
    element: <ProtectedRoute><DashboardPage /></ProtectedRoute>,
  },
  {
    path: '/goals/create',
    element: <ProtectedRoute><CreateGoalPage /></ProtectedRoute>,
  },
  {
    path: '/goals/:goalId/checkin',
    element: <ProtectedRoute><CheckinPage /></ProtectedRoute>,
  },
  {
    path: '/pods',
    element: <ProtectedRoute><PodsPage /></ProtectedRoute>,
  },
  {
    path: '/pods/:podId',
    element: <ProtectedRoute><PodDetailPage /></ProtectedRoute>,
  },
  {
    path: '/profile',
    element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
  },
  {
    path: '/wallet',
    element: <ProtectedRoute><WalletPage /></ProtectedRoute>,
  },
  { path: '*', element: <NotFoundPage /> },
];

export type Path =
  | '/'
  | '/login'
  | '/signup'
  | '/onboarding'
  | '/dashboard'
  | '/goals/create'
  | '/pods'
  | '/profile'
  | '/wallet';

export type Params = Record<string, string | undefined>;
