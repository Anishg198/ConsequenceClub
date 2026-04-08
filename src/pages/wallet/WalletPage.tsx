import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft, TrendingDown, RefreshCw,
  Wallet, CheckCircle2, Clock, XCircle, ArrowUpRight, ArrowDownLeft
} from 'lucide-react';

interface Transaction {
  id: number;
  type: 'stake' | 'refund' | 'donation' | 'fee';
  amount: string;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  description: string | null;
  createdAt: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
}

interface WalletSummary {
  totalStaked: string;
  totalRefunded: string;
  totalDonated: string;
  goalsCompleted: number;
  goalsFailed: number;
}

const TYPE_META: Record<string, { label: string; icon: React.ElementType; color: string; sign: string }> = {
  stake: { label: 'Stake', icon: ArrowUpRight, color: '#F59E0B', sign: '-' },
  refund: { label: 'Refund', icon: ArrowDownLeft, color: '#10B981', sign: '+' },
  donation: { label: 'Donation', icon: TrendingDown, color: '#EF4444', sign: '-' },
  fee: { label: 'Fee', icon: TrendingDown, color: '#6B7280', sign: '-' },
};

const STATUS_META: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', color: 'text-amber-600', icon: Clock },
  completed: { label: 'Completed', color: 'text-emerald-600', icon: CheckCircle2 },
  failed: { label: 'Failed', color: 'text-red-600', icon: XCircle },
  refunded: { label: 'Refunded', color: 'text-blue-600', icon: RefreshCw },
};

export default function WalletPage() {
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'stake' | 'refund' | 'donation'>('all');

  useEffect(() => {
    fetch('/api/wallet', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        setSummary(data.summary);
        setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.type === filter);

  return (
    <>
      <title>Wallet — ConsequenceClub</title>
      <div className="min-h-screen bg-[#F7F7F5]">
        {/* Top bar */}
        <div className="bg-white border-b border-border sticky top-0 z-40">
          <div className="container mx-auto max-w-2xl px-4">
            <div className="flex h-14 items-center gap-3">
              <Link to="/dashboard" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
                <ArrowLeft size={18} className="text-muted-foreground" />
              </Link>
              <span className="font-heading font-bold text-foreground">Wallet</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-2xl px-4 py-8 space-y-5">
          {/* Balance card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-foreground rounded-2xl p-6 text-white"
          >
            <div className="flex items-center gap-2 mb-4">
              <Wallet size={18} className="text-primary" />
              <span className="text-sm font-semibold text-white/60">Stake Summary</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Total Staked', value: summary?.totalStaked || '0', color: '#F59E0B' },
                { label: 'Refunded', value: summary?.totalRefunded || '0', color: '#10B981' },
                { label: 'Donated', value: summary?.totalDonated || '0', color: '#EF4444' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-xs text-white/50 mb-1">{s.label}</p>
                  <p className="font-heading font-black text-lg" style={{ color: s.color }}>
                    ₹{Number(s.value).toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white rounded-2xl border border-border p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span className="text-xs text-muted-foreground">Goals Won</span>
              </div>
              <p className="font-heading font-black text-3xl text-foreground">{summary?.goalsCompleted ?? 0}</p>
              <p className="text-xs text-muted-foreground mt-0.5">stake returned</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="bg-white rounded-2xl border border-border p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <XCircle size={16} className="text-red-500" />
                <span className="text-xs text-muted-foreground">Goals Lost</span>
              </div>
              <p className="font-heading font-black text-3xl text-foreground">{summary?.goalsFailed ?? 0}</p>
              <p className="text-xs text-muted-foreground mt-0.5">donated to charity</p>
            </motion.div>
          </div>

          {/* Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl border border-border overflow-hidden"
          >
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-heading font-bold text-base text-foreground">Transactions</h3>
              <div className="flex items-center gap-1 bg-muted rounded-xl p-1">
                {(['all', 'stake', 'refund', 'donation'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                      filter === f ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="p-5 space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-3 animate-pulse">
                    <div className="w-10 h-10 rounded-xl bg-muted" />
                    <div className="flex-1">
                      <div className="h-3 bg-muted rounded w-1/2 mb-2" />
                      <div className="h-2 bg-muted rounded w-1/3" />
                    </div>
                    <div className="h-4 bg-muted rounded w-16" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-10 text-center">
                <Wallet size={32} className="text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No transactions yet</p>
                <Link to="/goals/create" className="text-primary text-sm font-semibold hover:underline mt-2 inline-block">
                  Create your first goal →
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filtered.map(tx => {
                  const meta = TYPE_META[tx.type] || TYPE_META.fee;
                  const statusMeta = STATUS_META[tx.status] || STATUS_META.pending;
                  const Icon = meta.icon;
                  const StatusIcon = statusMeta.icon;
                  return (
                    <div key={tx.id} className="flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${meta.color}18` }}>
                        <Icon size={18} style={{ color: meta.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {tx.description || meta.label}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <StatusIcon size={11} className={statusMeta.color} />
                          <span className={`text-xs ${statusMeta.color}`}>{statusMeta.label}</span>
                          <span className="text-xs text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={`font-bold text-sm ${tx.type === 'refund' ? 'text-emerald-600' : 'text-foreground'}`}>
                          {meta.sign}₹{Number(tx.amount).toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-muted-foreground">{tx.currency}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
}
