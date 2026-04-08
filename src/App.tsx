import { lazy, Suspense, useMemo } from 'react';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';

import AiroErrorBoundary from '../dev-tools/src/AiroErrorBoundary';
import CookieBannerErrorBoundary from '@/components/CookieBannerErrorBoundary';
import RootLayout from './layouts/RootLayout';
import Spinner from './components/Spinner';
import { routes } from './routes';

const CookieBanner = lazy(() =>
  import('@/components/CookieBanner').catch((error) => {
    console.warn('Failed to load CookieBanner:', error);
    return { default: () => null };
  })
);

const SpinnerFallback = () => (
  <div className="flex justify-center py-8 h-screen items-center">
    <Spinner />
  </div>
);

const isDev = import.meta.env.MODE === 'development';

export default function App() {
  const router = useMemo(() =>
    createBrowserRouter([
      {
        path: '/',
        element: isDev ? (
          <AiroErrorBoundary>
            <Suspense fallback={<SpinnerFallback />}>
              <RootLayout>
                <Outlet />
              </RootLayout>
            </Suspense>
          </AiroErrorBoundary>
        ) : (
          <Suspense fallback={<SpinnerFallback />}>
            <RootLayout>
              <Outlet />
            </RootLayout>
          </Suspense>
        ),
        children: routes,
      },
    ]),
  []);

  return (
    <>
      <RouterProvider router={router} />
      <CookieBannerErrorBoundary>
        <Suspense fallback={null}>
          <CookieBanner />
        </Suspense>
      </CookieBannerErrorBoundary>
    </>
  );
}
