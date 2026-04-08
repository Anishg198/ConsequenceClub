import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Users, Search, Flame, Clock, TrendingUp,
  Dumbbell, BookOpen, Briefcase, Heart, Repeat, ArrowRight, Plus
} from 'lucide-react';

interface Pod {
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
  memberCount: number;
  totalStaked: string;
  createdAt: string;
}

const CATEGORY_META: Record<string, { icon: React.ElementType; color: string }> = {
  fitness: { icon: Dumbbell, color: '#F59E0B' },
  learning: { icon: BookOpen, color: '#3B82F6' },
  finance: { icon: TrendingUp, color: '#10B981' },
  productivity: { icon: Briefcase, color: '#8B5CF6' },
  health: { icon: Heart, color: '#EF4444' },
  creativity: { icon: Repeat, color: '#F97316' },
};

const ALL_CATEGORIES = ['all', 'fitness', 'learning', 'finance', 'productivity', 'health', 'creativity'];

function PodCard({ pod }: { pod: Pod }) {
  const meta = CATEGORY_META[pod.category.toLowerCase()] || { icon: Users, color: '#6B7280' };
  const Icon = meta.icon;
  const fillPct = pod.maxMembers > 0 ? (pod.memberCount / pod.maxMembers) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-border rounded-2xl overflow-hidden hover:shadow-md transition-all group"
    >
      {/* Top bar */}
      <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${meta.color}, ${meta.color}88)` }} />

      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${meta.color}18` }}>
            <Icon size={20} style={{ color: meta.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-semibold capitalize text-muted-foreground">{pod.category}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                pod.status === 'open' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'
              }`}>
                {pod.status === 'open' ? 'Open' : pod.status}
              </span>
            </div>
            <h3 className="font-heading font-bold text-foreground text-base leading-tight">{pod.name}</h3>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{pod.goalDescription}</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { icon: Users, value: `${pod.memberCount}/${pod.maxMembers}`, label: 'members' },
            { icon: Clock, value: `${pod.durationDays}d`, label: 'duration' },
            { icon: Flame, value: `₹${Number(pod.minStake).toLocaleString('en-IN')}`, label: 'min stake' },
          ].map(s => (
            <div key={s.label} className="text-center p-2 rounded-xl bg-muted/50">
              <p className="font-bold text-sm text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Fill bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>{pod.memberCount} joined</span>
            <span>{pod.maxMembers - pod.memberCount} spots left</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${fillPct}%`, background: meta.color }}
            />
          </div>
        </div>

        {/* Total staked */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-muted-foreground">Total staked</span>
          <span className="text-sm font-bold text-foreground">₹{Number(pod.totalStaked).toLocaleString('en-IN')}</span>
        </div>

        <Link
          to={`/pods/${pod.id}`}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-foreground text-white text-sm font-bold hover:bg-foreground/90 transition-all group-hover:shadow-sm"
        >
          View Pod <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}

export default function PodsPage() {
  const [pods, setPods] = useState<Pod[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    fetch('/api/pods', { credentials: 'include' })
      .then(r => r.json())
      .then(data => setPods(Array.isArray(data) ? data : []))
      .catch(() => setPods([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = pods.filter(p => {
    const matchCat = activeCategory === 'all' || p.category.toLowerCase() === activeCategory;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.goalDescription.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <>
      <title>Browse Pods — ConsequenceClub</title>
      <div className="min-h-screen bg-[#F7F7F5]">
        {/* Top bar */}
        <div className="bg-white border-b border-border sticky top-0 z-40">
          <div className="container mx-auto max-w-6xl px-4 lg:px-8">
            <div className="flex h-14 items-center justify-between">
              <Link to="/dashboard" className="font-heading font-black text-lg text-foreground">
                consequence<span className="text-primary">club</span>
              </Link>
              <div className="flex items-center gap-2">
                <Link to="/dashboard" className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
                <Link to="/goals/create" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all">
                  <Plus size={15} /> New Goal
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-6xl px-4 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-heading font-black text-3xl text-foreground mb-2">Accountability Pods</h1>
            <p className="text-muted-foreground">Join a group. Share the pressure. Multiply the results.</p>
          </div>

          {/* Search + Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search pods..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
            {ALL_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
                  activeCategory === cat
                    ? 'bg-foreground text-white'
                    : 'bg-white border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'
                }`}
              >
                {cat === 'all' ? 'All Pods' : cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white border border-border rounded-2xl p-5 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-3" />
                  <div className="h-3 bg-muted rounded w-full mb-2" />
                  <div className="h-3 bg-muted rounded w-2/3 mb-4" />
                  <div className="h-8 bg-muted rounded" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-border">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <Users size={28} className="text-muted-foreground" />
              </div>
              <h3 className="font-heading text-lg font-bold text-foreground mb-2">No pods found</h3>
              <p className="text-muted-foreground text-sm">Try a different category or search term.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(pod => <PodCard key={pod.id} pod={pod} />)}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
