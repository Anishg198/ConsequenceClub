import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useSession } from '@/lib/auth/auth-client';
import {
  ChevronRight, ChevronLeft, Dumbbell, TrendingUp, BookOpen,
  Briefcase, Heart, Repeat, Zap, Check, AlertCircle, X
} from 'lucide-react';

// ── Constants ─────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: 'fitness', label: 'Fitness', icon: Dumbbell, color: '#F59E0B', desc: 'Gym, running, weight loss' },
  { id: 'learning', label: 'Learning', icon: BookOpen, color: '#3B82F6', desc: 'Courses, reading, skills' },
  { id: 'finance', label: 'Finance', icon: TrendingUp, color: '#10B981', desc: 'Saving, investing, budgeting' },
  { id: 'productivity', label: 'Productivity', icon: Briefcase, color: '#8B5CF6', desc: 'Work, habits, focus' },
  { id: 'health', label: 'Health', icon: Heart, color: '#EF4444', desc: 'Sleep, diet, wellness' },
  { id: 'creativity', label: 'Creativity', icon: Repeat, color: '#F97316', desc: 'Writing, art, music' },
];

const CHARITIES = [
  { id: 'cry', name: 'CRY India', desc: 'Child Rights and You' },
  { id: 'peta', name: 'PETA India', desc: 'People for Ethical Treatment of Animals' },
  { id: 'goonj', name: 'Goonj', desc: 'Disaster relief & rural development' },
  { id: 'helpage', name: 'HelpAge India', desc: 'Support for elderly' },
  { id: 'akshaya', name: 'Akshaya Patra', desc: 'Mid-day meals for children' },
  { id: 'pratham', name: 'Pratham', desc: 'Education for underprivileged children' },
];

const DURATIONS = [
  { days: 7, label: '1 Week', desc: 'Quick sprint' },
  { days: 21, label: '21 Days', desc: 'Build a habit' },
  { days: 30, label: '30 Days', desc: 'Monthly challenge' },
  { days: 60, label: '60 Days', desc: 'Deep commitment' },
  { days: 90, label: '90 Days', desc: 'Life-changing' },
];

const STAKES = [500, 1000, 2000, 5000, 10000];

// ── Razorpay loader ───────────────────────────────────────────────────────────
declare global {
  interface Window {
    Razorpay: new (opts: Record<string, unknown>) => { open(): void };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

// ── Step indicator ────────────────────────────────────────────────────────────
function StepDot({ step, current, label }: { step: number; current: number; label: string }) {
  const done = current > step;
  const active = current === step;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
        done ? 'bg-primary text-white' : active ? 'bg-foreground text-white' : 'bg-muted text-muted-foreground'
      }`}>
        {done ? <Check size={14} /> : step}
      </div>
      <span className={`text-xs font-medium hidden sm:block ${active ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function CreateGoalPage() {
  const navigate = useNavigate();
  const { data: session } = useSession();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationDays, setDurationDays] = useState(30);
  const [checkinFrequency, setCheckinFrequency] = useState<'daily' | 'weekly'>('daily');
  const [stakeAmount, setStakeAmount] = useState(1000);
  const [customStake, setCustomStake] = useState('');
  const [charityId, setCharityId] = useState('');
  const [charityName, setCharityName] = useState('');
  const [verificationMethod, setVerificationMethod] = useState<'self' | 'photo' | 'peer'>('self');

  const finalStake = customStake ? Number(customStake) : stakeAmount;

  async function handleCreateAndPay() {
    setError('');
    setSubmitting(true);
    try {
      // 1. Create goal
      const goalRes = await fetch('/api/goals', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title, description, category, stakeAmount: finalStake,
          charityId, charityName, durationDays, checkinFrequency, verificationMethod,
        }),
      });
      const goalData = await goalRes.json();
      if (!goalRes.ok) throw new Error(goalData.error || 'Failed to create goal');
      const goalId = goalData.id;

      // 2. Create Razorpay order
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalId }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Failed to create payment order');

      // 3. Load Razorpay & open checkout
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Failed to load payment gateway');

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.orderId,
        name: 'ConsequenceClub',
        description: `Stake for: ${title}`,
        prefill: {
          name: session?.user?.name || '',
          email: session?.user?.email || '',
        },
        theme: { color: '#F59E0B' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          // 4. Verify payment
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              goalId,
            }),
          });
          if (verifyRes.ok) {
            navigate('/dashboard?goal=created');
          } else {
            setError('Payment verification failed. Contact support.');
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            navigate(`/dashboard`);
          },
        },
      });
      rzp.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  const canNext = () => {
    if (step === 1) return !!category;
    if (step === 2) return title.trim().length >= 5;
    if (step === 3) return !!charityId && finalStake >= 100;
    return true;
  };

  const steps = ['Category', 'Goal Details', 'Stake & Charity', 'Review & Pay'];

  return (
    <>
      <title>Create Goal — ConsequenceClub</title>
      <div className="min-h-screen bg-[#F7F7F5] flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="container mx-auto max-w-2xl px-4 py-4 flex items-center justify-between">
            <Link to="/dashboard" className="font-heading font-black text-lg text-foreground">
              consequence<span className="text-primary">club</span>
            </Link>
            <Link to="/dashboard" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
              <X size={18} className="text-muted-foreground" />
            </Link>
          </div>
        </div>

        <div className="flex-1 container mx-auto max-w-2xl px-4 py-8">
          {/* Step indicator */}
          <div className="flex items-center justify-between mb-8 relative">
            {steps.map((label, i) => (
              <div key={label} className="flex items-center flex-1">
                <StepDot step={i + 1} current={step} label={label} />
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 transition-all ${step > i + 1 ? 'bg-primary' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-700">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* ── Step 1: Category ── */}
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="font-heading font-black text-2xl text-foreground mb-2">What are you working on?</h2>
                <p className="text-muted-foreground text-sm mb-6">Pick the category that best fits your goal.</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        category === cat.id
                          ? 'border-primary bg-primary/5 shadow-[0_0_0_3px_rgba(245,158,11,0.15)]'
                          : 'border-border bg-white hover:border-primary/40'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: `${cat.color}18` }}>
                        <cat.icon size={18} style={{ color: cat.color }} />
                      </div>
                      <p className="font-bold text-sm text-foreground">{cat.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{cat.desc}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Goal Details ── */}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="font-heading font-black text-2xl text-foreground mb-2">Define your goal</h2>
                <p className="text-muted-foreground text-sm mb-6">Be specific. Vague goals fail. Precise goals succeed.</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1.5">Goal title *</label>
                    <input
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="e.g. Run 5km every day for 30 days"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-white text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-1.5">Description (optional)</label>
                    <textarea
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder="Add more context about your goal..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-white text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Duration</label>
                    <div className="flex flex-wrap gap-2">
                      {DURATIONS.map(d => (
                        <button
                          key={d.days}
                          onClick={() => setDurationDays(d.days)}
                          className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                            durationDays === d.days ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-white text-foreground hover:border-primary/40'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Check-in frequency</label>
                    <div className="flex gap-3">
                      {(['daily', 'weekly'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setCheckinFrequency(f)}
                          className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold capitalize transition-all ${
                            checkinFrequency === f ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-white text-foreground hover:border-primary/40'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Verification method</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'self', label: 'Self-report', desc: 'Honor system' },
                        { id: 'photo', label: 'Photo proof', desc: 'Upload evidence' },
                        { id: 'peer', label: 'Peer verify', desc: 'Pod members confirm' },
                      ].map(v => (
                        <button
                          key={v.id}
                          onClick={() => setVerificationMethod(v.id as 'self' | 'photo' | 'peer')}
                          className={`p-3 rounded-xl border-2 text-left transition-all ${
                            verificationMethod === v.id ? 'border-primary bg-primary/5' : 'border-border bg-white hover:border-primary/40'
                          }`}
                        >
                          <p className="text-xs font-bold text-foreground">{v.label}</p>
                          <p className="text-xs text-muted-foreground">{v.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 3: Stake & Charity ── */}
            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="font-heading font-black text-2xl text-foreground mb-2">Set your stake</h2>
                <p className="text-muted-foreground text-sm mb-6">
                  This money is held in escrow. Succeed → get it back. Fail → it goes to the charity you pick.
                </p>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">Stake amount (₹)</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {STAKES.map(s => (
                        <button
                          key={s}
                          onClick={() => { setStakeAmount(s); setCustomStake(''); }}
                          className={`px-4 py-2 rounded-xl border-2 text-sm font-bold transition-all ${
                            stakeAmount === s && !customStake ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-white text-foreground hover:border-primary/40'
                          }`}
                        >
                          ₹{s.toLocaleString('en-IN')}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      value={customStake}
                      onChange={e => setCustomStake(e.target.value)}
                      placeholder="Or enter custom amount (min ₹100)"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-white text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      If you fail, your ₹{finalStake.toLocaleString('en-IN')} goes to:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {CHARITIES.map(c => (
                        <button
                          key={c.id}
                          onClick={() => { setCharityId(c.id); setCharityName(c.name); }}
                          className={`p-3 rounded-xl border-2 text-left transition-all ${
                            charityId === c.id ? 'border-primary bg-primary/5' : 'border-border bg-white hover:border-primary/40'
                          }`}
                        >
                          <p className="text-sm font-bold text-foreground">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 4: Review ── */}
            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="font-heading font-black text-2xl text-foreground mb-2">Review your commitment</h2>
                <p className="text-muted-foreground text-sm mb-6">Once you pay, there's no backing out. That's the point.</p>

                <div className="bg-white rounded-2xl border border-border overflow-hidden mb-6">
                  <div className="bg-foreground p-5">
                    <div className="flex items-center gap-2 mb-1">
                      <Zap size={16} className="text-primary fill-current" />
                      <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Your Commitment</span>
                    </div>
                    <h3 className="font-heading font-black text-xl text-white">{title}</h3>
                    <p className="text-white/60 text-sm mt-1 capitalize">{category} · {durationDays} days · {checkinFrequency} check-ins</p>
                  </div>
                  <div className="p-5 space-y-3">
                    {[
                      { label: 'Stake Amount', value: `₹${finalStake.toLocaleString('en-IN')}`, highlight: true },
                      { label: 'If you succeed', value: `₹${finalStake.toLocaleString('en-IN')} returned to you` },
                      { label: 'If you fail', value: `₹${finalStake.toLocaleString('en-IN')} → ${charityName}` },
                      { label: 'Duration', value: `${durationDays} days` },
                      { label: 'Check-ins required', value: checkinFrequency === 'daily' ? `${durationDays} daily` : `${Math.ceil(durationDays / 7)} weekly` },
                      { label: 'Verification', value: verificationMethod },
                    ].map(row => (
                      <div key={row.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                        <span className="text-sm text-muted-foreground">{row.label}</span>
                        <span className={`text-sm font-bold ${row.highlight ? 'text-primary text-base' : 'text-foreground'}`}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800 mb-4">
                  <strong>By proceeding, you agree:</strong> Your stake is held in escrow. If you miss check-ins or fail your goal, the full amount is donated to {charityName}. No refunds, no exceptions.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={() => step > 1 ? setStep(s => s - 1) : navigate('/dashboard')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-white text-foreground text-sm font-semibold hover:bg-muted transition-all"
            >
              <ChevronLeft size={16} /> {step === 1 ? 'Cancel' : 'Back'}
            </button>

            {step < 4 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canNext()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-[0_0_16px_rgba(245,158,11,0.2)]"
              >
                Continue <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleCreateAndPay}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-60 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)]"
              >
                <Zap size={16} className="fill-current" />
                {submitting ? 'Processing...' : `Stake ₹${finalStake.toLocaleString('en-IN')} & Start`}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
