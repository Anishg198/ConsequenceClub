import { useState, FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle2, Zap } from 'lucide-react';
import { signUp, useSession } from '@/lib/auth/auth-client';
import Logo from '@/components/Logo';

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
    { label: 'Special char', ok: /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/`~]/.test(password) },
  ];
  const passed = checks.filter((c) => c.ok).length;
  if (!password) return null;

  const barColor = passed <= 1 ? 'bg-red-400' : passed <= 2 ? 'bg-amber-400' : passed <= 3 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="mt-2.5">
      <div className="flex gap-1 mb-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= passed ? barColor : 'bg-muted'}`} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1">
        {checks.map((c) => (
          <div key={c.label} className={`flex items-center gap-1.5 text-xs transition-colors ${c.ok ? 'text-emerald-600' : 'text-muted-foreground'}`}>
            <CheckCircle2 size={10} className={c.ok ? 'text-emerald-500' : 'text-muted-foreground/30'} />
            {c.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SignupPage() {
  const { data: session, isPending } = useSession();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isPending && session) return <Navigate to="/onboarding" replace />;

  function validatePassword(pwd: string): string | null {
    if (pwd.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain an uppercase letter';
    if (!/[0-9]/.test(pwd)) return 'Password must contain a number';
    if (!/[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/`~]/.test(pwd)) return 'Password must contain a special character';
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const pwdError = validatePassword(password);
    if (pwdError) { setError(pwdError); return; }
    setLoading(true);
    try {
      const result = await signUp.email({ email, password, name });
      if (result.error) { setError(result.error.message || 'Failed to create account'); return; }
      navigate('/onboarding', { replace: true });
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <title>Create Account — ConsequenceClub</title>
      <div className="min-h-screen bg-background flex">

        {/* ── Left: Dark panel ─────────────────────────────────── */}
        <div className="hidden lg:flex lg:w-[46%] bg-foreground relative overflow-hidden flex-col justify-between p-12">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[120px] -translate-y-1/3 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-primary/8 rounded-full blur-[80px]" />

          <div className="relative z-10">
            <Logo size="sm" inverted />
          </div>

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <p className="text-primary text-xs font-bold uppercase tracking-widest mb-5">Why it works</p>
              <h2 className="font-heading font-black text-white text-4xl leading-[1.05] mb-8">
                Money talks.<br />
                <span className="text-primary">Excuses don't.</span>
              </h2>

              {/* Proof points */}
              <div className="flex flex-col gap-4">
                {[
                  { stat: '94%', label: 'of users who stake ₹2,000+ complete their goal' },
                  { stat: '3.2×', label: 'more likely to succeed vs. free accountability apps' },
                  { stat: '₹47L+', label: 'staked by our community this year' },
                ].map(({ stat, label }) => (
                  <div key={stat} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                    <span className="font-heading font-black text-primary text-2xl flex-shrink-0 w-16">{stat}</span>
                    <span className="text-white/60 text-sm leading-snug">{label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 rounded-xl bg-primary/10 border border-primary/20">
                <p className="text-white/80 text-sm italic leading-relaxed">
                  "I'd tried every productivity app. Nothing worked until I had ₹5,000 on the line. I wasn't about to let that go to PETA."
                </p>
                <p className="text-primary text-xs font-bold mt-2">— Rohit S., lost 8kg in 90 days</p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ── Right: Form ──────────────────────────────────────── */}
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
              <h1 className="font-heading font-black text-foreground text-3xl mb-2">Put money on it.</h1>
              <p className="text-muted-foreground text-sm">Create your free account. Stakes are optional — but effective.</p>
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
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-foreground mb-1.5">Full Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="name" type="text" value={name}
                    onChange={(e) => setName(e.target.value)}
                    required disabled={loading} placeholder="Rohit Sharma"
                    className="w-full pl-10 pr-4 py-3 bg-white border border-border rounded-xl text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300/50 focus:border-amber-400 disabled:opacity-50 transition-all shadow-sm"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-1.5">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="email" type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required disabled={loading} placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-white border border-border rounded-xl text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300/50 focus:border-amber-400 disabled:opacity-50 transition-all shadow-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-foreground mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="password" type={showPassword ? 'text' : 'password'} value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required disabled={loading} placeholder="Min 8 chars, A-Z, 0-9, special"
                    className="w-full pl-10 pr-10 py-3 bg-white border border-border rounded-xl text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300/50 focus:border-amber-400 disabled:opacity-50 transition-all shadow-sm"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <PasswordStrength password={password} />
              </div>

              <button
                type="submit" disabled={loading}
                className="group w-full py-3.5 rounded-xl bg-foreground text-white font-bold text-sm hover:bg-foreground/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-1 shadow-lg"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </form>

            {/* Trust signals */}
            <div className="mt-5 flex items-center justify-center gap-4">
              {['Free to join', 'No card required', 'Fee only if you fail'].map((t) => (
                <div key={t} className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CheckCircle2 size={11} className="text-emerald-500" />
                  {t}
                </div>
              ))}
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-background text-xs text-muted-foreground">already have an account?</span>
              </div>
            </div>

            <Link
              to="/login"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border-2 border-border text-foreground font-semibold text-sm hover:bg-muted hover:border-foreground/20 transition-all"
            >
              <Zap size={14} className="text-primary fill-current" />
              Sign In Instead
            </Link>

            <p className="mt-5 text-center text-xs text-muted-foreground">
              By signing up you agree to our{' '}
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
