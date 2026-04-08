import { useState, FormEvent } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Zap, ArrowRight, TrendingUp, Target, Trophy } from 'lucide-react';
import { signIn, useSession } from '@/lib/auth/auth-client';
import Logo from '@/components/Logo';

const STATS = [
  { icon: TrendingUp, value: '₹8.4Cr', label: 'Staked this month' },
  { icon: Target, value: '94%', label: 'Goals completed' },
  { icon: Trophy, value: '12,400+', label: 'Active members' },
];

const TESTIMONIALS = [
  { name: 'Priya M.', text: 'Lost 8kg in 90 days. The ₹5,000 stake was the only thing that worked.', tag: 'Fitness' },
  { name: 'Arjun K.', text: 'Read 24 books this year. Never managed more than 3 before.', tag: 'Learning' },
  { name: 'Sneha R.', text: 'Saved ₹1.2L in 6 months. Consequence Club changed everything.', tag: 'Finance' },
];

export default function LoginPage() {
  const { data: session, isPending } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isPending && session) return <Navigate to={from} replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn.email({ email, password });
      if (result.error) { setError(result.error.message || 'Invalid email or password'); return; }
      // Force a hard navigation so the session cookie is picked up fresh
      // by ProtectedRoute before it renders
      window.location.href = from;
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <title>Sign In — ConsequenceClub</title>
      <div className="min-h-screen bg-background flex">

        {/* ── Left Panel: Branding ─────────────────────────────── */}
        <div className="hidden lg:flex lg:w-[52%] bg-foreground relative overflow-hidden flex-col justify-between p-12">
          {/* Noise texture overlay */}
          <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjY1IiBudW1PY3RhdmVzPSIzIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMSIvPjwvc3ZnPg==')]" />

          {/* Amber glow blobs */}
          <div className="absolute top-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full bg-primary/20 blur-[100px]" />
          <div className="absolute bottom-[-60px] left-[-60px] w-[300px] h-[300px] rounded-full bg-primary/10 blur-[80px]" />

          {/* Logo */}
          <div className="relative z-10">
            <Logo size="sm" inverted />
          </div>

          {/* Hero text */}
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-primary text-xs font-bold uppercase tracking-widest">Real Stakes. Real Results.</span>
              </div>
              <h1 className="font-heading font-black text-white text-5xl leading-[1.05] mb-6">
                Your goals.<br />
                Your money.<br />
                <span className="text-primary">Your call.</span>
              </h1>
              <p className="text-white/50 text-lg leading-relaxed max-w-sm">
                Set a goal. Stake real money. Succeed and get it back. Fail and it goes to charity. Simple. Brutal. Effective.
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-3 gap-4 mt-10"
            >
              {STATS.map(({ icon: Icon, value, label }) => (
                <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <Icon size={16} className="text-primary mb-2" />
                  <div className="text-white font-heading font-black text-xl">{value}</div>
                  <div className="text-white/40 text-xs mt-0.5">{label}</div>
                </div>
              ))}
            </motion.div>

            {/* Testimonial ticker */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-8 space-y-3"
            >
              {TESTIMONIALS.map((t) => (
                <div key={t.name} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-primary font-bold text-xs">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-white/70 text-xs leading-relaxed">"{t.text}"</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-white/40 text-xs font-semibold">{t.name}</span>
                      <span className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">{t.tag}</span>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* ── Right Panel: Form ────────────────────────────────── */}
        <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            {/* Mobile logo */}
            <div className="flex lg:hidden mb-8">
              <Logo size="sm" />
            </div>

            <div className="mb-8">
              <h2 className="font-heading font-black text-foreground text-3xl mb-2">Welcome back</h2>
              <p className="text-muted-foreground text-sm">Sign in to your account and keep your streak alive.</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 mb-5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600"
              >
                <AlertCircle size={15} className="flex-shrink-0" />
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-1.5">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="email" type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required disabled={loading}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-white border border-border rounded-xl text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-50 transition-all shadow-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-sm font-semibold text-foreground">Password</label>
                  <a href="#" className="text-xs text-primary font-semibold hover:underline">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="password" type={showPassword ? 'text' : 'password'} value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required disabled={loading} placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 bg-white border border-border rounded-xl text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-50 transition-all shadow-sm"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit" disabled={loading}
                className="group w-full py-3.5 rounded-xl bg-foreground text-white font-bold text-sm hover:bg-foreground/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-1 shadow-lg"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Sign In <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" /></>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-background text-xs text-muted-foreground">or</span>
              </div>
            </div>

            {/* Signup CTA */}
            <div className="bg-muted rounded-xl p-4 text-center">
              <p className="text-sm text-muted-foreground mb-3">Don't have an account yet?</p>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all shadow-[0_4px_14px_rgba(245,158,11,0.3)]"
              >
                <Zap size={14} className="fill-current" />
                Create Free Account
              </Link>
            </div>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              By signing in you agree to our{' '}
              <Link to="/terms" className="underline hover:text-foreground">Terms</Link>
              {' '}and{' '}
              <Link to="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>.
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}
