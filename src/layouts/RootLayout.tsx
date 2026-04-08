import { type ReactElement } from 'react';
import { useLocation } from 'react-router-dom';

import Footer from '@/layouts/parts/Footer';
import Header from '@/layouts/parts/Header';
import Website from '@/layouts/Website';

// Routes that manage their own full-screen layout (no shared header/footer)
const BARE_ROUTES = ['/login', '/signup', '/onboarding', '/dashboard', '/goals', '/pods', '/profile', '/wallet'];

interface RootLayoutProps {
  children: ReactElement;
}

export default function RootLayout({ children }: RootLayoutProps) {
  const { pathname } = useLocation();
  const isBare = BARE_ROUTES.some((r) => pathname.startsWith(r));

  if (isBare) {
    return <Website>{children}</Website>;
  }

  return (
    <Website>
      <Header />
      {children}
      <Footer />
    </Website>
  );
}
