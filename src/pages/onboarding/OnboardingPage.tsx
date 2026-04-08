import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Dumbbell, TrendingUp, BookOpen, Repeat, Briefcase, Heart,
  Bell, Mail, Smartphone, CheckCircle2, ArrowRight, ChevronLeft,
} from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';
import Logo from '@/components/Logo';

const CATEGORIES = [
  { id: 'fitness', label: 'Fitness', icon: Dumbbell, desc: 'Exercise, diet, weight', color: '#F97316', bg: 'bg-orange-50 border-orange-200' },
  { id: 'finance', label: 'Finance', icon: TrendingUp, desc: 'Saving, spending', color: '#10B981', bg: 'bg-emerald-50 border-emerald-200' },
  { id: 'learning', label: 'Learning', icon: BookOpen, desc: 'Reading, courses', color: '#3B82F6', bg: 'bg-blue-50 border-blue-200' },
  { id: 'habits', label: 'Habits', icon: Repeat, desc: 'Daily routines', color: '#8B5CF6', bg: 'bg-violet-50 border-violet-200' },
  { id: 'career', label: 'Career', icon: Briefcase, desc: 'Work, networking', color: '#06B6D4', bg: 'bg-cyan-50 border-cyan-200' },
  { id: 'relationships', label: 'Relationships', icon: Heart, desc: 'Family, friends', color: '#EC4899', bg: 'bg-pink-50 border-pink-200' },
];

const STEPS = ['Welcome', 'Focus', 'Notifications', 'Done'];

interface OnboardingData {
  weaknessCategory: string;
  notifyEmail: boolean;
  notifyPush: boolean;
  notifyCheckin: boolean;
}

export default function OnboardingPage() {
  const { data: session } = useSession();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    weaknessCategory: '',
    notifyEmail: true,
    notifyPush: true,
    notifyCheckin: true,
  });

  const firstName = session?.user?.name?.split(' ')[0] || 'there';

  async function saveAndFinish() {
    setSaving(true);
    try {
      await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch { /* non-blocking */ }
    finally {
      setSaving(false);
      navigate('/dashboard', { replace: true });
    }
  }

  const slide = {
    enter: { opacity: 0, x: 32 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -32 },
  };

  return (
    <>
      <title>Welcome — ConsequenceClub</title>
      <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4 py-12">
        {/* Subtle dot bg */}
        <div className="fixed inset-0 bg-amber-dots opacity-40 pointer-events-none" />

        <div className="relative w-full max-w-lg">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <Logo size="sm" />
          </div>

          {/* Step progress */}
          <div className="flex items-center gap-2 mb-6">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-foreground' : 'bg-border'}`} />
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mb-6">Step {step + 1} of {STEPS.length}</p>

          {/* Card */}
          <div className="bg-white border-2 border-border rounded-2xl overflow-hidden shadow-md">
            <AnimatePresence mode="wait">

              {/* ── Step 0: Welcome ──────────────────────────────── */}
              {step === 0 && (
                <motion.div key="welcome" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.28 }} className="p-8 text-center">
                  <div className="w-20 h-20 rounded-2xl bg-amber-50 border-2 border-amber-200 flex items-center justify-center mx-auto mb-6">
                    <span className="text-4xl">⚡</span>
                  </div>
                  <h1 className="font-heading text-3xl font-black text-foreground mb-3">
                    Hey {firstName}!
                  </h1>
                  <p className="text-muted-foreground leading-relaxed mb-8 max-w-sm mx-auto">
                    You're about to put real money on your goals. Let's get you set up in 2 minutes.
                  </p>
                  <div className="flex flex-col gap-3 text-left mb-8 max-w-xs mx-auto">
                    {[
                      'Set a goal and stake real money',
                      'Pick a charity you\'d hate to donate to',
                      'Succeed = full refund. Fail = they get it.',
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <CheckCircle2 size={12} className="text-amber-600" />
                        </div>
                        <span className="text-sm text-foreground">{item}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setStep(1)}
                    className="w-full py-3.5 rounded-xl bg-foreground text-white font-bold text-sm hover:bg-foreground/90 transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    Let's Go <ArrowRight size={15} />
                  </button>
                </motion.div>
              )}

              {/* ── Step 1: Focus Area ───────────────────────────── */}
              {step === 1 && (
                <motion.div key="focus" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.28 }} className="p-8">
                  <button onClick={() => setStep(0)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
                    <ChevronLeft size={15} /> Back
                  </button>
                  <h2 className="font-heading text-2xl font-black text-foreground mb-1.5">What's your biggest weakness?</h2>
                  <p className="text-muted-foreground text-sm mb-6">We'll suggest goals here. Change anytime.</p>

                  <div className="grid grid-cols-2 gap-2.5 mb-8">
                    {CATEGORIES.map((cat) => {
                      const selected = data.weaknessCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setData((d) => ({ ...d, weaknessCategory: cat.id }))}
                          className={`p-4 rounded-xl border-2 text-left transition-all ${selected ? `${cat.bg} shadow-sm` : 'bg-muted/30 border-border hover:border-border/60'}`}
                        >
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2.5" style={{ background: `${cat.color}15` }}>
                            <cat.icon size={16} style={{ color: cat.color }} />
                          </div>
                          <p className="text-sm font-bold text-foreground">{cat.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{cat.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    disabled={!data.weaknessCategory}
                    className="w-full py-3.5 rounded-xl bg-foreground text-white font-bold text-sm hover:bg-foreground/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    Continue <ArrowRight size={15} />
                  </button>
                </motion.div>
              )}

              {/* ── Step 2: Notifications ────────────────────────── */}
              {step === 2 && (
                <motion.div key="notifications" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.28 }} className="p-8">
                  <button onClick={() => setStep(1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
                    <ChevronLeft size={15} /> Back
                  </button>
                  <h2 className="font-heading text-2xl font-black text-foreground mb-1.5">Stay accountable</h2>
                  <p className="text-muted-foreground text-sm mb-6">Missing check-ins = goal failed. Stay notified.</p>

                  <div className="flex flex-col gap-3 mb-8">
                    {[
                      { key: 'notifyEmail' as const, icon: Mail, label: 'Email reminders', desc: 'Daily check-in reminders and goal updates' },
                      { key: 'notifyPush' as const, icon: Smartphone, label: 'Push notifications', desc: 'Real-time alerts on your device' },
                      { key: 'notifyCheckin' as const, icon: Bell, label: 'Check-in deadline alerts', desc: '1 hour before your check-in is due' },
                    ].map(({ key, icon: Icon, label, desc }) => {
                      const on = data[key];
                      return (
                        <button
                          key={key}
                          onClick={() => setData((d) => ({ ...d, [key]: !d[key] }))}
                          className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${on ? 'bg-amber-50 border-amber-200' : 'bg-muted/30 border-border'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${on ? 'bg-amber-100' : 'bg-muted'}`}>
                            <Icon size={17} className={on ? 'text-amber-600' : 'text-muted-foreground'} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-foreground">{label}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${on ? 'bg-foreground border-foreground' : 'border-border'}`}>
                            {on && <CheckCircle2 size={11} className="text-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setStep(3)}
                    className="w-full py-3.5 rounded-xl bg-foreground text-white font-bold text-sm hover:bg-foreground/90 transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    Continue <ArrowRight size={15} />
                  </button>
                </motion.div>
              )}

              {/* ── Step 3: Done ─────────────────────────────────── */}
              {step === 3 && (
                <motion.div key="done" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.28 }} className="p-8 text-center">
                  <motion.div
                    initial={{ scale: 0, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
                    className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center mx-auto mb-6"
                  >
                    <CheckCircle2 size={36} className="text-emerald-500" />
                  </motion.div>

                  <h2 className="font-heading text-3xl font-black text-foreground mb-2">You're all set!</h2>
                  <p className="text-muted-foreground mb-1">Time to put your money where your mouth is.</p>
                  <p className="text-sm font-bold text-primary mb-8">Commit. Or Pay.</p>

                  {/* Summary */}
                  <div className="bg-muted/50 rounded-xl p-4 mb-8 text-left border border-border">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Your setup</p>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Focus area</span>
                        <span className="font-bold text-foreground capitalize">{data.weaknessCategory}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Notifications</span>
                        <span className="font-bold text-foreground text-xs">
                          {[data.notifyEmail && 'Email', data.notifyPush && 'Push', data.notifyCheckin && 'Alerts'].filter(Boolean).join(', ') || 'None'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={saveAndFinish}
                    disabled={saving}
                    className="w-full py-3.5 rounded-xl bg-foreground text-white font-bold text-sm hover:bg-foreground/90 disabled:opacity-50 transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>Go to Dashboard <ArrowRight size={15} /></>
                    )}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
