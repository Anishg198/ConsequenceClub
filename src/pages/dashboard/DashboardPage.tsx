import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'motion/react';
import { useSession } from '@/lib/auth/auth-client';
import {
  Plus, Zap, Flame, Target, Trophy, TrendingUp,
  CheckCircle2, Clock, AlertCircle, Users, ArrowRight,
  Wallet, BarChart3
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Goal {
  id: number;
  title: string;
  category: string;
  stakeAmount: string;
  charityName: string;
  status: string;
  currentStreak: number;
  longestStreak: number;
  totalCheckins: number;
  durationDays: number;
  checkinFrequency: string;
  nextCheckinDue: string | null;
  startDate: string | null;
  endDate: string | null;
}

// ── Progress Ring ─────────────────────────────────────────────────────────────
function ProgressRing({ percent, color, size = 80 }: { percent: number; color: string; size?: number }) {
  const ref = useRef<SVGCircleElement>(null);
  const inView = useInView(ref, { once: true });
  const radius = (size - 10) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (inView ? Math.min(percent, 100) / 100 : 0) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E5E7EB" strokeWidth={6} />
      <circle
        ref={ref} cx={size / 2} cy={size / 2} r={radius}
        fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  );
}

// ── Goal Card ─────────────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  fitness: '#F59E0B', learning: '#3B82F6', finance: '#10B981',
  productivity: '#8B5CF6', health: '#EF4444', relationships: '#EC4899',
  creativity: '#F97316', mindfulness: '#06B6D4',
};

function GoalCard({ goal }: { goal: Goal }) {
  const color = CATEGORY_COLORS[goal.category.toLowerCase()] || '#F59E0B';
  const progress = goal.durationDays > 0
    ? Math.min((goal.totalCheckins / (goal.checkinFrequency === 'daily' ? goal.durationDays : Math.ceil(goal.durationDays / 7))) * 100, 100)
    : 0;

  const isDue = goal.nextCheckinDue && new Date(goal.nextCheckinDue) <= new Date();
  const daysLeft = goal.endDate
    ? Math.max(0, Math.ceil((new Date(goal.endDate).getTime() - Date.now()) / 86400000))
    : null;

  const statusBadge = {
    active: { label: 'Active', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    pending_payment: { label: 'Awaiting Payment', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    completed: { label: 'Completed', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    failed: { label: 'Failed', cls: 'bg-red-50 text-red-700 border-red-200' },
  }[goal.status] || { label: goal.status, cls: 'bg-muted text-muted-foreground border-border' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-border rounded-2xl p-5 hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${statusBadge.cls}`}>
              {statusBadge.label}
            </span>
            <span className="text-xs text-muted-foreground capitalize">{goal.category}</span>
          </div>
          <h3 className="font-heading font-bold text-foreground text-base leading-tight truncate">{goal.title}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Stake: ₹{Number(goal.stakeAmount).toLocaleString('en-IN')} → {goal.charityName}</p>
        </div>
        <div className="relative flex-shrink-0">
          <ProgressRing percent={progress} color={color} size={64} />
          <div className="absolute inset-0 flex items-center justify-center rotate-90">
            <span className="text-xs font-bold" style={{ color }}>{Math.round(progress)}%</span>
          </div>
        </div>
      </div>

      {/* Streak */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5">
          <Flame size={14} className="text-amber-500" />
          <span className="text-sm font-bold text-foreground">{goal.currentStreak}</span>
          <span className="text-xs text-muted-foreground">streak</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2 size={14} className="text-emerald-500" />
          <span className="text-sm font-bold text-foreground">{goal.totalCheckins}</span>
          <span className="text-xs text-muted-foreground">check-ins</span>
        </div>
        {daysLeft !== null && (
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-muted-foreground" />
            <span className="text-sm font-bold text-foreground">{daysLeft}d</span>
            <span className="text-xs text-muted-foreground">left</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {goal.status === 'active' && (
          <Link
            to={`/goals/${goal.id}/checkin`}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition-all ${
              isDue
                ? 'bg-primary text-white hover:bg-primary/90 shadow-[0_0_16px_rgba(245,158,11,0.3)]'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <Zap size={14} className={isDue ? 'fill-current' : ''} />
            {isDue ? 'Check In Now' : 'Check In'}
          </Link>
        )}
        {goal.status === 'pending_payment' && (
          <Link
            to={`/goals/${goal.id}/pay`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold bg-amber-500 text-white hover:bg-amber-600 transition-all"
          >
            <Zap size={14} className="fill-current" />
            Complete Payment
          </Link>
        )}
        <Link
          to={`/goals/${goal.id}`}
          className="px-3 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
        >
          Details
        </Link>
      </div>
    </motion.div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { data: session } = useSession();
  const name = session?.user?.name?.split(' ')[0] || 'there';

  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    fetch('/api/goals', { credentials: 'include' })
      .then(r => r.json())
      .then(data => { setGoals(Array.isArray(data) ? data : []); })
      .catch(() => setGoals([]))
      .finally(() => setLoading(false));
  }, []);

  const activeGoals = goals.filter(g => g.status === 'active');
  const pendingGoals = goals.filter(g => g.status === 'pending_payment');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const totalStaked = goals.reduce((s, g) => s + Number(g.stakeAmount), 0);
  const dueToday = activeGoals.filter(g => g.nextCheckinDue && new Date(g.nextCheckinDue) <= new Date());
  const bestStreak = goals.reduce((m, g) => Math.max(m, g.longestStreak), 0);

  const filtered = filter === 'all' ? goals : filter === 'active' ? activeGoals : completedGoals;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <title>Dashboard — ConsequenceClub</title>
      <div className="min-h-screen bg-[#F7F7F5]">
        {/* ── Top Bar ── */}
        <div className="bg-white border-b border-border sticky top-0 z-40">
          <div className="container mx-auto max-w-6xl px-4 lg:px-8">
            <div className="flex h-14 items-center justify-between">
              <Link to="/" className="font-heading font-black text-lg text-foreground">
                consequence<span className="text-primary">club</span>
              </Link>
              <div className="flex items-center gap-2">
                <Link to="/pods" className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Pods
                </Link>
                <Link to="/wallet" className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Wallet
                </Link>
                <Link to="/profile" className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Profile
                </Link>
                <Link
                  to="/goals/create"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all shadow-[0_0_16px_rgba(245,158,11,0.2)]"
                >
                  <Plus size={15} /> New Goal
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl px-4 lg:px-8 py-8">
          {/* ── Header ── */}
          <div className="mb-8">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-sm text-muted-foreground mb-1">{greeting},</p>
              <h1 className="font-heading font-black text-3xl text-foreground">{name} 👋</h1>
            </motion.div>
          </div>

          {/* ── Due Today Alert ── */}
          {dueToday.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
                  <AlertCircle size={18} className="text-amber-600" />
                </div>
                <div>
                  <p className="font-bold text-amber-900 text-sm">
                    {dueToday.length} check-in{dueToday.length > 1 ? 's' : ''} due today
                  </p>
                  <p className="text-xs text-amber-700">Don't break your streak — your money is on the line.</p>
                </div>
              </div>
              <Link
                to={`/goals/${dueToday[0].id}/checkin`}
                className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-sm font-bold hover:bg-amber-600 transition-all"
              >
                Check In <ArrowRight size={14} />
              </Link>
            </motion.div>
          )}

          {/* ── Stats Row ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Target, label: 'Active Goals', value: activeGoals.length, color: '#F59E0B', sub: `${pendingGoals.length} pending payment` },
              { icon: Flame, label: 'Best Streak', value: `${bestStreak}d`, color: '#EF4444', sub: 'personal record' },
              { icon: Trophy, label: 'Completed', value: completedGoals.length, color: '#10B981', sub: 'goals achieved' },
              { icon: TrendingUp, label: 'Total Staked', value: `₹${totalStaked.toLocaleString('en-IN')}`, color: '#3B82F6', sub: 'across all goals' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-white rounded-2xl border border-border p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${stat.color}18` }}>
                    <stat.icon size={16} style={{ color: stat.color }} />
                  </div>
                  <span className="text-xs text-muted-foreground font-medium">{stat.label}</span>
                </div>
                <p className="font-heading font-black text-2xl text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* ── Goals Section ── */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-bold text-xl text-foreground">Your Goals</h2>
            <div className="flex items-center gap-1 bg-muted rounded-xl p-1">
              {(['all', 'active', 'completed'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize ${
                    filter === f ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white border border-border rounded-2xl p-5 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-3" />
                  <div className="h-3 bg-muted rounded w-1/2 mb-4" />
                  <div className="h-8 bg-muted rounded" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-border">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <Zap size={28} className="text-primary fill-current" />
              </div>
              <h3 className="font-heading text-lg font-bold text-foreground mb-2">
                {filter === 'all' ? 'No goals yet' : `No ${filter} goals`}
              </h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-xs">
                {filter === 'all' ? 'Create your first goal, stake some money, and start your streak.' : `You have no ${filter} goals right now.`}
              </p>
              {filter === 'all' && (
                <Link
                  to="/goals/create"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all"
                >
                  <Plus size={16} /> Create First Goal
                </Link>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(g => <GoalCard key={g.id} goal={g} />)}
            </div>
          )}

          {/* ── Quick Links ── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            {[
              { to: '/pods', icon: Users, label: 'Browse Pods', desc: 'Join an accountability group', color: '#8B5CF6' },
              { to: '/wallet', icon: Wallet, label: 'Wallet', desc: 'View stakes & transactions', color: '#10B981' },
              { to: '/profile', icon: BarChart3, label: 'Your Stats', desc: 'Track your progress over time', color: '#3B82F6' },
            ].map(item => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-border hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${item.color}18` }}>
                  <item.icon size={20} style={{ color: item.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <ArrowRight size={16} className="text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
