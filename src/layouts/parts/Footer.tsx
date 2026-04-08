import { Link } from 'react-router-dom';
import { Twitter, Instagram, Linkedin } from 'lucide-react';
import Logo from '@/components/Logo';

export default function Footer() {
  const year = new Date().getFullYear();

  const cols = {
    Product: [
      { label: 'How It Works', href: '/#how-it-works' },
      { label: 'Goal Categories', href: '/#categories' },
      { label: 'Pods', href: '/#pods' },
      { label: 'Pricing', href: '/pricing' },
    ],
    Company: [
      { label: 'About', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
    ],
    Legal: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Refund Policy', href: '/refunds' },
      { label: 'Cookie Policy', href: '/cookies' },
    ],
  };

  return (
    <footer className="bg-foreground text-white">
      {/* CTA strip */}
      <div className="border-b border-white/10">
        <div className="container mx-auto px-4 lg:px-8 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-heading font-black text-2xl md:text-3xl text-white leading-tight">
              Stop saying. <span className="text-primary">Start doing.</span>
            </p>
            <p className="text-white/50 text-sm mt-1">Free to join. Fee only if you fail.</p>
          </div>
          <Link
            to="/signup"
            className="flex-shrink-0 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all glow-amber"
          >
            Create Your First Goal →
          </Link>
        </div>
      </div>

      {/* Main grid */}
      <div className="container mx-auto px-4 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Logo size="sm" inverted linkTo="/" />
            <p className="text-white/40 text-sm leading-relaxed mt-4 mb-6 max-w-xs">
              Put real money on your goals. Succeed and get it back. Fail and it goes to a charity you hate. No excuses.
            </p>
            <div className="flex items-center gap-2">
              {[
                { icon: Twitter, href: '#', label: 'Twitter' },
                { icon: Instagram, href: '#', label: 'Instagram' },
                { icon: Linkedin, href: '#', label: 'LinkedIn' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-white/8 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/15 transition-all"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(cols).map(([cat, items]) => (
            <div key={cat}>
              <p className="text-xs font-bold text-white/30 uppercase tracking-widest mb-4">{cat}</p>
              <ul className="flex flex-col gap-2.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      className="text-sm text-white/55 hover:text-white transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/8">
        <div className="container mx-auto px-4 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/30">
            © {year} ConsequenceClub. All rights reserved. Payments secured by Razorpay.
          </p>
          <p className="text-xs font-bold text-primary tracking-widest uppercase">
            Commit. Or Pay.
          </p>
        </div>
      </div>
    </footer>
  );
}
