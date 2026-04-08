import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useSession } from '@/lib/auth/auth-client';
import {
  ArrowLeft, Users, Clock, Flame, CheckCircle2,
  AlertCircle, Zap, Calendar
} from 'lucide-react';

interface PodDetail {
  id: number;
  name: string;
  description: string;
  category: string;
  goalDescription: string;
  minStake: string;
  maxMembers: number;
  durationDays: number;
  checkinFrequency: string;
  status: string;
  startDate: string | null;
  endDate: string | null;
  creatorId: string;
  memberCount: number;
  totalStaked: string;
  members?: Array<{
    userId: string;
    userName: string;
    stakeAmount: string;
    currentStreak: number;
    totalCheckins: number;
    status: string;
  }>;
}

export default function PodDetailPage() {
  const { podId } = useParams<{ podId: string }>();
  const navigate = useNavigate();
  const { data: session } = useSession();

  const [pod, setPod] = useState<PodDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');
  const [stakeAmount, setStakeAmount] = useState('');

  useEffect(() => {
    if (!podId) return;
    fetch(`/api/pods/${podId}`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        setPod(data);
        setStakeAmount(String(Math.round(Number(data.minStake))));
      })
      .catch(() => setError('Failed to load pod'))
      .finally(() => setLoading(false));
  }, [podId]);

  async function handleJoin() {
    if (!pod || !stakeAmount) return;
    const amount = Number(stakeAmount);
    if (amount < Number(pod.minStake)) {
      setError(`Minimum stake is ₹${Number(pod.minStake).toLocaleString('en-IN')}`);
      return;
    }
    setJoining(true);
    setError('');
    try {
      const res = await fetch(`/api/pods/${podId}/join`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stakeAmount: amount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to join pod');
      navigate('/dashboard?joined=pod');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to join');
    } finally {
      setJoining(false);
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!pod) return (
    <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center">
      <div className="text-center">
        <p className="text-muted-foreground mb-4">Pod not found</p>
        <Link to="/pods" className="text-primary font-semibold hover:underline">Browse Pods</Link>
      </div>
    </div>
  );

  const fillPct = pod.maxMembers > 0 ? (pod.memberCount / pod.maxMembers) * 100 : 0;
  const isCreator = session?.user?.id === pod.creatorId;

  return (
    <>
      <title>{pod.name} — ConsequenceClub</title>
      <div className="min-h-screen bg-[#F7F7F5]">
        {/* Top bar */}
        <div className="bg-white border-b border-border sticky top-0 z-40">
          <div className="container mx-auto max-w-4xl px-4 lg:px-8">
            <div className="flex h-14 items-center gap-3">
              <Link to="/pods" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
                <ArrowLeft size={18} className="text-muted-foreground" />
              </Link>
              <span className="font-heading font-bold text-foreground">{pod.name}</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-4xl px-4 lg:px-8 py-8">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main */}
            <div className="lg:col-span-2 space-y-6">
              {/* Hero card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-border overflow-hidden"
              >
                <div className="bg-foreground p-6">
                  <span className="text-xs font-bold text-white/50 uppercase tracking-widest capitalize">{pod.category}</span>
                  <h1 className="font-heading font-black text-2xl text-white mt-1 mb-2">{pod.name}</h1>
                  <p className="text-white/70 text-sm">{pod.goalDescription}</p>
                </div>
                <div className="p-6">
                  {pod.description && (
                    <p className="text-muted-foreground text-sm mb-4">{pod.description}</p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { icon: Users, label: 'Members', value: `${pod.memberCount}/${pod.maxMembers}` },
                      { icon: Clock, label: 'Duration', value: `${pod.durationDays} days` },
                      { icon: Flame, label: 'Min Stake', value: `₹${Number(pod.minStake).toLocaleString('en-IN')}` },
                      { icon: Calendar, label: 'Check-ins', value: pod.checkinFrequency },
                    ].map(s => (
                      <div key={s.label} className="text-center p-3 rounded-xl bg-muted/50">
                        <s.icon size={16} className="text-muted-foreground mx-auto mb-1" />
                        <p className="font-bold text-sm text-foreground">{s.value}</p>
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Fill bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>{pod.memberCount} members joined</span>
                      <span>{pod.maxMembers - pod.memberCount} spots remaining</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${fillPct}%` }} />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Members */}
              {pod.members && pod.members.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl border border-border p-5"
                >
                  <h2 className="font-heading font-bold text-lg text-foreground mb-4">Members</h2>
                  <div className="space-y-3">
                    {pod.members.map((m, i) => (
                      <div key={m.userId} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {m.userName?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{m.userName}</p>
                          <p className="text-xs text-muted-foreground">Stake: ₹{Number(m.stakeAmount).toLocaleString('en-IN')}</p>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Flame size={12} className="text-amber-500" />{m.currentStreak}</span>
                          <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-emerald-500" />{m.totalCheckins}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sidebar: Join */}
            <div className="space-y-4">
              {pod.status === 'open' && !isCreator && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="bg-white rounded-2xl border border-border p-5 sticky top-20"
                >
                  <h3 className="font-heading font-bold text-lg text-foreground mb-1">Join this Pod</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Stake your money and commit to the group goal.
                  </p>

                  {error && (
                    <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
                      <AlertCircle size={14} /> {error}
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="block text-xs font-semibold text-foreground mb-1.5">
                      Your stake (min ₹{Number(pod.minStake).toLocaleString('en-IN')})
                    </label>
                    <input
                      type="number"
                      value={stakeAmount}
                      onChange={e => setStakeAmount(e.target.value)}
                      placeholder={`₹${Number(pod.minStake).toLocaleString('en-IN')}`}
                      className="w-full px-3 py-2.5 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 mb-4">
                    Fail the pod goal → your stake goes to charity. No exceptions.
                  </div>

                  <button
                    onClick={handleJoin}
                    disabled={joining || !stakeAmount}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-50 transition-all shadow-[0_0_16px_rgba(245,158,11,0.2)]"
                  >
                    <Zap size={15} className="fill-current" />
                    {joining ? 'Joining...' : 'Join Pod'}
                  </button>
                </motion.div>
              )}

              {/* Stats */}
              <div className="bg-white rounded-2xl border border-border p-5">
                <h3 className="font-heading font-bold text-base text-foreground mb-3">Pod Stats</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total staked</span>
                    <span className="font-bold text-foreground">₹{Number(pod.totalStaked).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Status</span>
                    <span className={`font-bold capitalize ${pod.status === 'open' ? 'text-emerald-600' : 'text-muted-foreground'}`}>{pod.status}</span>
                  </div>
                  {pod.startDate && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Starts</span>
                      <span className="font-bold text-foreground">{new Date(pod.startDate).toLocaleDateString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
