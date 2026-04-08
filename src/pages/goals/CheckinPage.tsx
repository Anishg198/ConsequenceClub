import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Zap, CheckCircle2, Flame, Camera, FileText, AlertCircle } from 'lucide-react';

interface Goal {
  id: number;
  title: string;
  category: string;
  stakeAmount: string;
  charityName: string;
  currentStreak: number;
  totalCheckins: number;
  durationDays: number;
  checkinFrequency: string;
  nextCheckinDue: string | null;
  verificationMethod: string;
}

export default function CheckinPage() {
  const { goalId } = useParams<{ goalId: string }>();

  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ streak: number; isComplete: boolean } | null>(null);

  useEffect(() => {
    if (!goalId) return;
    fetch(`/api/goals/${goalId}`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setGoal(data))
      .catch(() => setError('Failed to load goal'))
      .finally(() => setLoading(false));
  }, [goalId]);

  async function handleCheckin() {
    if (!goalId) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/checkins', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalId: Number(goalId), note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Check-in failed');
      setResult({ streak: data.streak, isComplete: data.isComplete });
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Check-in failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  // ── Success state ──
  if (done && result) return (
    <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl border border-border p-8 max-w-sm w-full text-center shadow-xl"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5"
        >
          <CheckCircle2 size={40} className="text-emerald-500" />
        </motion.div>

        {result.isComplete ? (
          <>
            <h2 className="font-heading font-black text-2xl text-foreground mb-2">Goal Complete!</h2>
            <p className="text-muted-foreground text-sm mb-6">
              You did it. Your stake will be refunded. Incredible work.
            </p>
          </>
        ) : (
          <>
            <h2 className="font-heading font-black text-2xl text-foreground mb-2">Check-in recorded!</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Keep going. Your money is still on the line.
            </p>
          </>
        )}

        <div className="flex items-center justify-center gap-2 mb-6 p-3 rounded-2xl bg-amber-50 border border-amber-200">
          <Flame size={20} className="text-amber-500" />
          <span className="font-heading font-black text-2xl text-amber-600">{result.streak}</span>
          <span className="text-sm font-semibold text-amber-700">day streak</span>
        </div>

        <Link
          to="/dashboard"
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all"
        >
          Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );

  return (
    <>
      <title>Check In — ConsequenceClub</title>
      <div className="min-h-screen bg-[#F7F7F5]">
        {/* Top bar */}
        <div className="bg-white border-b border-border">
          <div className="container mx-auto max-w-lg px-4">
            <div className="flex h-14 items-center gap-3">
              <Link to="/dashboard" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
                <ArrowLeft size={18} className="text-muted-foreground" />
              </Link>
              <span className="font-heading font-bold text-foreground">Daily Check-in</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-lg px-4 py-8">
          {goal && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              {/* Goal info */}
              <div className="bg-foreground rounded-2xl p-5 mb-6">
                <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-1 capitalize">{goal.category}</p>
                <h2 className="font-heading font-black text-xl text-white mb-3">{goal.title}</h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Flame size={14} className="text-amber-400" />
                    <span className="text-sm font-bold text-white">{goal.currentStreak}</span>
                    <span className="text-xs text-white/60">streak</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    <span className="text-sm font-bold text-white">{goal.totalCheckins}</span>
                    <span className="text-xs text-white/60">check-ins</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap size={14} className="text-primary fill-current" />
                    <span className="text-sm font-bold text-white">₹{Number(goal.stakeAmount).toLocaleString('en-IN')}</span>
                    <span className="text-xs text-white/60">at stake</span>
                  </div>
                </div>
              </div>

              {/* Stake reminder */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 mb-6">
                <p className="text-sm font-semibold text-amber-900">
                  Your ₹{Number(goal.stakeAmount).toLocaleString('en-IN')} is on the line.
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Miss too many check-ins and it goes to {goal.charityName}.
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-700">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              {/* Note */}
              <div className="bg-white rounded-2xl border border-border p-5 mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={16} className="text-muted-foreground" />
                  <label className="text-sm font-semibold text-foreground">What did you do today? (optional)</label>
                </div>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="e.g. Ran 5km in 28 minutes. Felt great."
                  rows={4}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                />
              </div>

              {goal.verificationMethod === 'photo' && (
                <div className="bg-white rounded-2xl border border-border p-5 mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Camera size={16} className="text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground">Photo proof</span>
                  </div>
                  <div className="border-2 border-dashed border-border rounded-xl p-6 text-center text-muted-foreground text-sm">
                    Photo upload coming soon
                  </div>
                </div>
              )}

              <button
                onClick={handleCheckin}
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-primary text-white font-black text-base hover:bg-primary/90 disabled:opacity-60 transition-all shadow-[0_0_24px_rgba(245,158,11,0.3)]"
              >
                <Zap size={18} className="fill-current" />
                {submitting ? 'Recording...' : 'Mark as Done'}
              </button>

              <p className="text-center text-xs text-muted-foreground mt-3">
                By checking in, you confirm you completed today's goal.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}
