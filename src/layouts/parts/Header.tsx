import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '@/components/Logo';

export default function Header() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // On homepage, hero is dark — header starts dark. On other pages, start light.
  const isHome = location.pathname === '/';

  useEffect(() => {
    // Reset scroll state on route change
    setScrolled(window.scrollY > 12);
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  // Close mobile menu on route change
  useEffect(() => setOpen(false), [location.pathname]);

  const navItems = [
    { href: '/#how-it-works', label: 'How It Works' },
    { href: '/#categories', label: 'Categories' },
    { href: '/#pods', label: 'Pods' },
  ];

  // Dark mode: transparent over hero (homepage only, not scrolled)
  const isDark = isHome && !scrolled;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || !isHome
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-border'
          : 'bg-foreground/40 backdrop-blur-sm'
      }`}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Logo size="sm" inverted={isDark} />

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isDark
                    ? 'text-white/80 hover:text-white hover:bg-white/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              to="/login"
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                isDark ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-foreground hover:bg-muted'
              }`}
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all shadow-sm"
            >
              Start Free
              <span>→</span>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
            className={`md:hidden w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
              isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-muted text-foreground'
            }`}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-border shadow-lg"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-4 py-3 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <div className="border-t border-border mt-2 pt-3 flex flex-col gap-2">
                <Link
                  to="/login"
                  className="px-4 py-3 rounded-xl text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-3 rounded-xl text-sm font-bold bg-foreground text-white text-center hover:bg-foreground/90 transition-colors"
                >
                  Start Free <span className="text-primary">→</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
