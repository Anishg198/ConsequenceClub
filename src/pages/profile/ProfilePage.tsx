import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useSession, signOut } from '@/lib/auth/auth-client';
import {
  ArrowLeft, Trophy, Target, TrendingUp,
  CheckCircle2, X, Edit2, Save, LogOut, AlertCircle
} from 'lucide-react';

interface Profile {
  userId: string;
  bio: string | null;
  weaknessCategory: string | null;
  notifyEmail: boolean;
  notifyPush: boolean;
  notifyCheckin: boolean;
  totalStaked: string;
  totalRefunded: string;
  totalDonated: string;
  goalsCompleted: number;
  goalsFailed: number;
}

const CATEGORIES = ['fitness', 'learning', 'finance', 'productivity', 'health', 'creativity'];

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [_loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [bio, setBio] = useState('');
  const [weaknessCategory, setWeaknessCategory] = useState('');
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyCheckin, setNotifyCheckin] = useState(true);

  useEffect(() => {
    fetch('/api/profile', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        setProfile(data);
        setBio(data.bio || '');
        setWeaknessCategory(data.weaknessCategory || '');
        setNotifyEmail(data.notifyEmail ?? true);
        setNotifyCheckin(data.notifyCheckin ?? true);
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio, weaknessCategory, notifyEmail, notifyCheckin }),
      });
      if (!res.ok) throw new Error('Failed to save');
      const data = await res.json();
      setProfile(data);
      setEditing(false);
      setSuccess('Profile updated!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  const successRate = profile
    ? profile.goalsCompleted + profile.goalsFailed > 0
      ? Math.round((profile.goalsCompleted / (profile.goalsCompleted + profile.goalsFailed)) * 100)
      : 0
    : 0;

  return (
    <>
      <title>Profile — ConsequenceClub</title>
      <div className="min-h-screen bg-[#F7F7F5]">
        {/* Top bar */}
        <div className="bg-white border-b border-border sticky top-0 z-40">
          <div className="container mx-auto max-w-2xl px-4">
            <div className="flex h-14 items-center justify-between">
              <div className="flex items-center gap-3">
                <Link to="/dashboard" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
                  <ArrowLeft size={18} className="text-muted-foreground" />
                </Link>
                <span className="font-heading font-bold text-foreground">Profile</span>
              </div>
              <div className="flex items-center gap-2">
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => setEditing(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
                      <X size={16} className="text-muted-foreground" />
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold bg-primary text-white hover:bg-primary/90 transition-all"
                    >
                      <Save size={14} /> {saving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-2xl px-4 py-8 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-sm text-red-700">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 size={16} /> {success}
            </div>
          )}

          {/* Avatar + name */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-border p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border-2 border-primary/20 flex items-center justify-center text-2xl font-black text-primary">
                {session?.user?.name?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <h2 className="font-heading font-black text-xl text-foreground">{session?.user?.name}</h2>
                <p className="text-sm text-muted-foreground">{session?.user?.email}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Member since {session?.user ? new Date().getFullYear() : '—'}
                </p>
              </div>
            </div>

            {editing && (
              <div className="mt-4 pt-4 border-t border-border">
                <label className="block text-sm font-semibold text-foreground mb-1.5">Bio</label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Tell your pod what drives you..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                />
              </div>
            )}
            {!editing && profile?.bio && (
              <p className="mt-3 text-sm text-muted-foreground border-t border-border pt-3">{profile.bio}</p>
            )}
          </motion.div>

          {/* Stats */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="grid grid-cols-2 gap-4">
            {[
              { icon: Trophy, label: 'Goals Completed', value: profile?.goalsCompleted ?? 0, color: '#10B981' },
              { icon: Target, label: 'Goals Failed', value: profile?.goalsFailed ?? 0, color: '#EF4444' },
              { icon: TrendingUp, label: 'Total Staked', value: `₹${Number(profile?.totalStaked || 0).toLocaleString('en-IN')}`, color: '#F59E0B' },
              { icon: CheckCircle2, label: 'Success Rate', value: `${successRate}%`, color: '#3B82F6' },
            ].map((s, i) => (
              <div key={s.label} className="bg-white rounded-2xl border border-border p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${s.color}18` }}>
                    <s.icon size={14} style={{ color: s.color }} />
                  </div>
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className="font-heading font-black text-2xl text-foreground">{s.value}</p>
              </div>
            ))}
          </motion.div>

          {/* Money flow */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl border border-border p-5">
            <h3 className="font-heading font-bold text-base text-foreground mb-4">Money Flow</h3>
            <div className="space-y-3">
              {[
                { label: 'Total staked', value: profile?.totalStaked || '0.00', color: '#F59E0B' },
                { label: 'Refunded (goals won)', value: profile?.totalRefunded || '0.00', color: '#10B981' },
                { label: 'Donated (goals lost)', value: profile?.totalDonated || '0.00', color: '#EF4444' },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: row.color }} />
                    <span className="text-sm text-muted-foreground">{row.label}</span>
                  </div>
                  <span className="font-bold text-sm text-foreground">₹{Number(row.value).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Weakness category */}
          {editing && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-border p-5">
              <h3 className="font-heading font-bold text-base text-foreground mb-3">Your weakness area</h3>
              <p className="text-xs text-muted-foreground mb-3">Where do you struggle most? We'll suggest relevant pods.</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setWeaknessCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                      weaknessCategory === cat ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Notifications */}
          {editing && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-border p-5">
              <h3 className="font-heading font-bold text-base text-foreground mb-4">Notifications</h3>
              <div className="space-y-3">
                {[
                  { label: 'Email notifications', value: notifyEmail, set: setNotifyEmail },
                  { label: 'Check-in reminders', value: notifyCheckin, set: setNotifyCheckin },
                ].map(n => (
                  <div key={n.label} className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{n.label}</span>
                    <button
                      onClick={() => n.set(!n.value)}
                      className={`w-11 h-6 rounded-full transition-all relative ${n.value ? 'bg-primary' : 'bg-muted'}`}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${n.value ? 'left-5' : 'left-0.5'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Sign out */}
          <button
            onClick={() => signOut().then(() => window.location.href = '/')}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-border bg-white text-muted-foreground text-sm font-semibold hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </>
  );
}
