import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'motion/react';
import {
  Dumbbell, TrendingUp, BookOpen, Repeat, Briefcase, Heart,
  Flame, Users, CheckCircle2, ArrowRight, Zap, Trophy, Shield,
  Clock, Star, ChevronRight } from
'lucide-react';

// ─── Animated Counter ─────────────────────────────────────────────────────────
function AnimatedCounter({ target, prefix = '', suffix = '' }: {target: number;prefix?: string;suffix?: string;}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const duration = 1800;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {setCount(target);clearInterval(timer);} else
      setCount(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <span ref={ref}>{prefix}{count.toLocaleString('en-IN')}{suffix}</span>;
}

// ─── Progress Ring ────────────────────────────────────────────────────────────
function ProgressRing({ percent, color, size = 72, label, value }: {percent: number;color: string;size?: number;label: string;value: string;}) {
  const ref = useRef<SVGCircleElement>(null);
  const inView = useInView(ref, { once: true });
  const radius = (size - 8) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (inView ? percent / 100 : 0) * circ;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E5E7EB" strokeWidth={5} />
          <circle
            ref={ref} cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke={color} strokeWidth={5} strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)' }} />

        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color }}>{value}</span>
      </div>
      <span className="text-[11px] text-muted-foreground font-medium">{label}</span>
    </div>);

}

// ─── Activity Feed ────────────────────────────────────────────────────────────
const FEED_ITEMS = [
{ name: 'Rohit S.', action: 'lost', amount: '₹800', target: 'PETA India', type: 'loss', time: '2m ago' },
{ name: 'Priya M.', action: 'staked', amount: '₹2,000', target: '30-day running goal', type: 'stake', time: '4m ago' },
{ name: 'Arjun K.', action: 'completed', amount: '₹1,500', target: 'No-sugar challenge', type: 'win', time: '7m ago' },
{ name: 'Sneha R.', action: 'lost', amount: '₹500', target: 'WWF India', type: 'loss', time: '11m ago' },
{ name: 'Vikram P.', action: 'staked', amount: '₹3,000', target: 'Daily meditation 60 days', type: 'stake', time: '15m ago' },
{ name: 'Ananya T.', action: 'completed', amount: '₹1,200', target: 'Read 10 books', type: 'win', time: '18m ago' },
{ name: 'Dev N.', action: 'lost', amount: '₹1,000', target: 'CRY India', type: 'loss', time: '22m ago' },
{ name: 'Kavya S.', action: 'staked', amount: '₹5,000', target: 'Marathon training', type: 'stake', time: '25m ago' }];


function ActivityFeed() {
  const [items, setItems] = useState(FEED_ITEMS.slice(0, 4));
  const [idx, setIdx] = useState(4);

  useEffect(() => {
    const timer = setInterval(() => {
      setItems((prev) => {
        const next = FEED_ITEMS[idx % FEED_ITEMS.length];
        return [next, ...prev.slice(0, 3)];
      });
      setIdx((i) => i + 1);
    }, 2800);
    return () => clearInterval(timer);
  }, [idx]);

  const cfg = {
    loss: { dot: 'bg-red-400', text: 'text-red-500', label: (i: typeof FEED_ITEMS[0]) => `lost ${i.amount} → ${i.target}` },
    win: { dot: 'bg-emerald-400', text: 'text-emerald-600', label: (i: typeof FEED_ITEMS[0]) => `completed ${i.target} — got ${i.amount} back` },
    stake: { dot: 'bg-amber-400', text: 'text-amber-600', label: (i: typeof FEED_ITEMS[0]) => `staked ${i.amount} on ${i.target}` }
  };

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence initial={false}>
        {items.map((item, i) => {
          const c = cfg[item.type as keyof typeof cfg];
          return (
            <motion.div
              key={`${item.name}-${item.time}-${i}`}
              initial={{ opacity: 0, y: -16, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-muted/60 border border-border">

              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${c.dot}`} />
              <p className="text-sm text-foreground flex-1 min-w-0 truncate">
                <span className="font-semibold">{item.name}</span>{' '}
                <span className={c.text}>{c.label(item)}</span>
              </p>
              <span className="text-xs text-muted-foreground flex-shrink-0">{item.time}</span>
            </motion.div>);

        })}
      </AnimatePresence>
    </div>);

}

// ─── Dashboard Mockup ─────────────────────────────────────────────────────────
function DashboardMockup() {
  return (
    <div className="relative w-full max-w-[420px] mx-auto">
      {/* Decorative blobs */}
      <div className="absolute -top-8 -right-8 w-48 h-48 bg-amber-400/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-amber-400/10 rounded-full blur-2xl" />

      <div className="relative rounded-2xl border border-border bg-white shadow-xl overflow-hidden">
        {/* Browser chrome */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/40">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
          </div>
          <div className="flex-1 h-4 bg-muted rounded-full mx-6" />
        </div>

        <div className="p-5">
          {/* Header row */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[11px] text-muted-foreground">Good morning,</p>
              <p className="text-sm font-bold text-foreground font-heading">Rohit 🔥</p>
            </div>
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
              <Flame size={11} className="text-amber-500" />
              <span className="text-[11px] font-bold text-amber-600">14 day streak</span>
            </div>
          </div>

          {/* Progress rings */}
          <div className="flex items-center justify-around mb-5 p-4 bg-muted/40 rounded-xl border border-border">
            <ProgressRing percent={72} color="#F59E0B" size={68} label="Running" value="72%" />
            <ProgressRing percent={45} color="#10B981" size={68} label="No Sugar" value="45%" />
            <ProgressRing percent={88} color="#3B82F6" size={68} label="Reading" value="88%" />
          </div>

          {/* Active goal */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wide">Active Goal</span>
              <span className="text-[10px] text-muted-foreground">Day 14 / 30</span>
            </div>
            <p className="text-sm font-bold text-foreground mb-2">Run 5km daily</p>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-1.5 bg-amber-100 rounded-full">
                <div className="h-full w-[47%] bg-amber-400 rounded-full" />
              </div>
              <span className="text-[11px] text-amber-600 font-bold flex-shrink-0">₹2,000 staked</span>
            </div>
          </div>

          {/* Streak calendar */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 28 }).map((_, i) =>
            <div key={i} className={`h-4 rounded-sm ${
            i < 14 ? 'bg-amber-400' : i < 18 ? 'bg-amber-200' : 'bg-muted'}`
            } />
            )}
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">April streak</p>
        </div>
      </div>
    </div>);

}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const categories = [
  { icon: Dumbbell, label: 'Fitness', example: 'Run 5km daily for 30 days', color: '#F97316', bg: 'bg-orange-50 border-orange-100' },
  { icon: TrendingUp, label: 'Finance', example: 'Save ₹10,000 this month', color: '#10B981', bg: 'bg-emerald-50 border-emerald-100' },
  { icon: BookOpen, label: 'Learning', example: 'Read 1 chapter every day', color: '#3B82F6', bg: 'bg-blue-50 border-blue-100' },
  { icon: Repeat, label: 'Habits', example: 'No social media before 9am', color: '#8B5CF6', bg: 'bg-violet-50 border-violet-100' },
  { icon: Briefcase, label: 'Career', example: 'Apply to 3 jobs per week', color: '#06B6D4', bg: 'bg-cyan-50 border-cyan-100' },
  { icon: Heart, label: 'Relationships', example: 'Call parents every Sunday', color: '#EC4899', bg: 'bg-pink-50 border-pink-100' }];


  const testimonials = [
  {
    name: 'Rohit Sharma', role: 'Product Manager, Bengaluru',
    goal: 'Lost 8kg in 90 days', stake: '₹5,000', result: 'Got it all back', isLoss: false,
    quote: 'I\'d tried every app. Nothing worked until I had ₹5,000 on the line going to PETA. I\'m not even a meat-eater but I wasn\'t about to let that happen.',
    img: '/airo-assets/images/pages/home/testimonial-1'
  },
  {
    name: 'Priya Nair', role: 'Startup Founder, Mumbai',
    goal: 'Shipped product in 60 days', stake: '₹10,000', result: 'Got it all back', isLoss: false,
    quote: 'My co-founder and I joined a Pod together. The peer pressure plus the money was insane motivation. We shipped 3 days early.',
    img: '/airo-assets/images/pages/home/testimonial-2'
  },
  {
    name: 'Arjun Mehta', role: 'Software Engineer, Pune',
    goal: 'Read 12 books in 3 months', stake: '₹3,000', result: 'Lost ₹3,000 to CRY', isLoss: true,
    quote: 'I failed. Lost ₹3,000 to CRY India. But honestly? It was the most productive 3 months of my life. I read 9 books. I\'m back for round 2.',
    img: '/airo-assets/images/pages/home/testimonial-3'
  }];


  return (
    <>
      <title>Commit. Or Pay. — ConsequenceClub</title>
      <meta name="description" content="Put real money on your goals. Succeed and get it back. Fail and it goes to a charity you hate. The accountability app with real stakes." />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#0d0d0d]">
        {/* Background video — dark bg-[#0d0d0d] shows if video fails to load */}
        <video
          autoPlay muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-60"
          src="https://blobby.wsimg.com/getty/videos/2150058039" />

        {/* Dark overlay — keeps text readable */}
        <div className="absolute inset-0 bg-foreground/70" />
        {/* Amber radial glow top-right */}
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-primary/10 rounded-full blur-[120px] translate-x-1/3 -translate-y-1/4" />
        {/* Subtle vignette bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-foreground/60 to-transparent" />

        <div className="relative container mx-auto px-4 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left */}
            <div>
              {/* Live badge */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-7">

                <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-xs font-bold text-white/90 uppercase tracking-widest">Live — 3,241 active goals</span>
              </motion.div>

              {/* Headline */}
              <h1 className="font-heading font-black leading-[0.92] tracking-tight mb-6" style={{ fontSize: 'clamp(3.5rem,9vw,6.5rem)' }}>
                {['Commit.', 'Or', 'Pay.'].map((word, i) =>
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08 + i * 0.14, ease: 'easeOut' as const }}
                  className={`block ${word === 'Pay.' ? 'text-primary' : 'text-white'}`}>

                    {word}
                  </motion.span>
                )}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="text-lg text-white/70 leading-relaxed mb-8 max-w-[440px]">

                Stake real money on your goals. Succeed and get it back. Fail and it goes to a charity you <em className="text-white not-italic font-semibold">hate</em>. No excuses. No exceptions.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.65 }}
                className="flex flex-col sm:flex-row gap-3 mb-10">

                <Link
                  to="/signup"
                  className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-primary text-white font-bold text-base hover:bg-primary/90 transition-all shadow-lg glow-amber">

                  <Zap size={17} className="fill-current" />
                  Start a Goal — It's Free
                  <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border-2 border-white/25 text-white font-semibold text-base hover:border-white/50 hover:bg-white/10 backdrop-blur-sm transition-all">

                  See How It Works
                </a>
              </motion.div>

              {/* Stats bar */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.85 }}
                className="grid grid-cols-3 divide-x divide-white/15 border border-white/15 rounded-2xl bg-white/10 backdrop-blur-md overflow-hidden">

                {[
                { label: 'Staked Today', value: 847200, prefix: '₹' },
                { label: 'Active Goals', value: 3241, prefix: '' },
                { label: 'Goals Completed', value: 12890, prefix: '' }].
                map((s) =>
                <div key={s.label} className="text-center py-4 px-2">
                    <p className="text-xl font-black text-white font-heading">
                      <AnimatedCounter target={s.value} prefix={s.prefix} />
                    </p>
                    <p className="text-[11px] text-white/50 mt-0.5">{s.label}</p>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Right: mockup */}
            <motion.div
              initial={{ opacity: 0, x: 40, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="hidden lg:block">

              <DashboardMockup />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF TICKER ──────────────────────────────────────────── */}
      <div className="border-y border-border bg-muted/40 py-3 overflow-hidden">
        <div className="flex gap-8 animate-[marquee_30s_linear_infinite] whitespace-nowrap">
          {Array.from({ length: 3 }).flatMap(() => [
          '🏆 Priya M. completed 30-day running goal — got ₹2,000 back',
          '💸 Rohit S. lost ₹800 to PETA India',
          '🔥 Morning Warriors Pod — 12 members, 0 dropouts',
          '✅ Arjun K. read 24 books this year',
          '⚡ Sneha R. saved ₹1.2L in 6 months',
          '🎯 Dev N. shipped his product 3 days early']
          ).map((text, i) =>
          <span key={i} className="text-sm text-muted-foreground font-medium flex-shrink-0">
              {text}
              <span className="mx-8 text-border">·</span>
            </span>
          )}
        </div>
      </div>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-28 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-16">

            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 uppercase tracking-widest mb-4">The System</span>
            <h2 className="font-heading text-4xl md:text-5xl font-black text-foreground">How It Works</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Step 01 — wide */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="lg:col-span-2 group p-8 rounded-2xl bg-white border-2 border-border hover:border-amber-300 hover:shadow-md transition-all">

              <div className="flex items-start justify-between mb-5">
                <span className="font-heading text-8xl font-black leading-none select-none" style={{ color: '#D1D5DB' }}>01</span>
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                  <CheckCircle2 size={22} className="text-amber-500" />
                </div>
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground mb-3">Set a Goal</h3>
              <p className="text-muted-foreground leading-relaxed">
                Define what you want to achieve. Pick a category, set a duration (7–180 days), choose your check-in frequency, and select how you'll verify progress — self-report, photo proof, GPS, or peer vote.
              </p>
            </motion.div>

            {/* Step 02 */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="group p-8 rounded-2xl bg-white border-2 border-border hover:border-emerald-300 hover:shadow-md transition-all">

              <div className="flex items-start justify-between mb-5">
                <span className="font-heading text-8xl font-black leading-none select-none" style={{ color: '#D1D5DB' }}>02</span>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                  <TrendingUp size={22} className="text-emerald-500" />
                </div>
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground mb-3">Stake Money</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Put real skin in the game. Stake ₹500–₹50,000 via Razorpay. <span className="text-amber-600 font-semibold">Fee only if you fail.</span>
              </p>
            </motion.div>

            {/* Step 03 */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="group p-8 rounded-2xl bg-white border-2 border-border hover:border-red-300 hover:shadow-md transition-all">

              <div className="flex items-start justify-between mb-5">
                <span className="font-heading text-8xl font-black leading-none select-none" style={{ color: '#D1D5DB' }}>03</span>
                <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                  <Shield size={22} className="text-red-500" />
                </div>
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground mb-3">Pick Your Nemesis</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Choose a charity you'd hate to donate to. PETA? WWF? CRY? That's your consequence. The discomfort is the point.
              </p>
            </motion.div>

            {/* Step 04 — wide, amber */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="lg:col-span-2 group p-8 rounded-2xl bg-foreground border-2 border-foreground hover:shadow-xl transition-all">

              <div className="flex items-start justify-between mb-5">
                <span className="font-heading text-8xl font-black text-white/10 leading-none select-none">04</span>
                <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Trophy size={22} className="text-primary" />
                </div>
              </div>
              <h3 className="font-heading text-2xl font-bold text-white mb-3">Succeed or Donate</h3>
              <p className="text-white/60 leading-relaxed mb-6">
                Complete your goal = <span className="text-emerald-400 font-semibold">full refund, zero fee</span>. Fail = your money goes to that charity plus a 5–8% platform fee. Two missed check-ins and it's over. No exceptions. No mercy.
              </p>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 bg-emerald-400/10 border border-emerald-400/20 rounded-xl px-4 py-2.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  <span className="text-sm font-bold text-emerald-400">Win → Full Refund</span>
                </div>
                <div className="flex items-center gap-2 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-2.5">
                  <Shield size={15} className="text-red-400" />
                  <span className="text-sm font-bold text-red-400">Fail → Charity Gets It</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── GOAL CATEGORIES ──────────────────────────────────────────────── */}
      <section id="categories" className="py-28 bg-muted/30">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-14">

            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 uppercase tracking-widest mb-4">What Will You Commit To?</span>
            <h2 className="font-heading text-4xl md:text-5xl font-black text-foreground">Goal Categories</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((cat, i) =>
            <motion.div
              key={cat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              whileHover={{ y: -4, transition: { duration: 0.18 } }}
              className={`group p-5 rounded-2xl bg-white border-2 ${cat.bg} hover:shadow-md transition-all cursor-pointer`}>

                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110" style={{ background: `${cat.color}15` }}>
                  <cat.icon size={20} style={{ color: cat.color }} />
                </div>
                <h3 className="font-heading font-bold text-foreground text-sm mb-1">{cat.label}</h3>
                <p className="text-xs text-muted-foreground leading-snug">{cat.example}</p>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── PODS SECTION ─────────────────────────────────────────────────── */}
      <section id="pods" className="py-28 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}>

              <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 uppercase tracking-widest mb-5">Social Accountability</span>
              <h2 className="font-heading text-4xl md:text-5xl font-black text-foreground mb-5">
                Go Solo or<br />Join a Pod
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Pods are accountability groups of 2–20 people. Everyone stakes money on the same goal. The leaderboard is public. Dropouts are announced. Ghost mode is available — but everyone knows who used it.
              </p>
              <div className="flex flex-col gap-3">
                {[
                { icon: Users, text: 'Up to 20 members per Pod', color: '#F59E0B' },
                { icon: Flame, text: 'Streak wall shows who\'s on fire', color: '#F97316' },
                { icon: Clock, text: 'One pause allowed (max 3 days)', color: '#3B82F6' },
                { icon: Trophy, text: 'Pod leaderboard with real-time rankings', color: '#10B981' }].
                map(({ icon: Icon, text, color }) =>
                <div key={text} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
                      <Icon size={16} style={{ color }} />
                    </div>
                    <span className="text-sm text-foreground font-medium">{text}</span>
                  </div>
                )}
              </div>
              <Link
                to="/pods"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-xl border-2 border-foreground/20 text-foreground font-semibold hover:bg-muted hover:border-foreground/40 transition-all">

                Browse Public Pods <ArrowRight size={15} />
              </Link>
            </motion.div>

            {/* Pod mockup */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="rounded-2xl border-2 border-border bg-white p-6 shadow-md">

              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-heading font-bold text-foreground">Morning Warriors Pod</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">12 members · ₹24,000 staked</p>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-emerald-600">Active</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 mb-5">
                {[
                { name: 'Priya M.', streak: 18, rank: 1, color: '#F59E0B' },
                { name: 'Rohit S.', streak: 14, rank: 2, color: '#10B981' },
                { name: 'Ananya T.', streak: 11, rank: 3, color: '#3B82F6' },
                { name: 'Dev N.', streak: 7, rank: 4, color: '#8B5CF6' }].
                map((m) =>
                <div key={m.name} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border">
                    <span className="text-xs font-bold text-muted-foreground w-5">#{m.rank}</span>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: m.color }}>
                      {m.name[0]}
                    </div>
                    <span className="text-sm font-medium text-foreground flex-1">{m.name}</span>
                    <div className="flex items-center gap-1">
                      <Flame size={11} className="text-amber-500" />
                      <span className="text-xs font-bold text-amber-600">{m.streak}d</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                <p className="text-xs text-red-600 font-medium">
                  ⚠️ Vikram P. missed 2 check-ins — goal failed. ₹2,000 → PETA India
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── LIVE ACTIVITY FEED ───────────────────────────────────────────── */}
      <section className="py-28 bg-muted/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}>

              <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 uppercase tracking-widest mb-5">Happening Right Now</span>
              <h2 className="font-heading text-4xl md:text-5xl font-black text-foreground mb-5">
                Real Stakes.<br />Real Consequences.
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                We show you both wins and losses. Because that's the point. Every loss is someone else's motivation. Every win is proof it works.
              </p>
              <div className="flex gap-8">
                <div>
                  <p className="font-heading text-3xl font-black text-emerald-500">68%</p>
                  <p className="text-xs text-muted-foreground mt-1">Success rate</p>
                </div>
                <div>
                  <p className="font-heading text-3xl font-black text-red-500">32%</p>
                  <p className="text-xs text-muted-foreground mt-1">Donated to charity</p>
                </div>
                <div>
                  <p className="font-heading text-3xl font-black text-amber-500">₹47L+</p>
                  <p className="text-xs text-muted-foreground mt-1">Total staked</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border-2 border-border bg-white p-5 shadow-md">

              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-bold text-foreground text-sm">Live Activity</h3>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-muted-foreground font-medium">Live</span>
                </div>
              </div>
              <ActivityFeed />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section className="py-28 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-14">

            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 uppercase tracking-widest mb-4">Real People. Real Stakes.</span>
            <h2 className="font-heading text-4xl md:text-5xl font-black text-foreground">The Results Speak</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map((t, i) =>
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className={`p-6 rounded-2xl border-2 ${t.isLoss ? 'border-red-200 bg-red-50' : 'border-border bg-white'} shadow-sm`}>

                <div className="flex items-center gap-3 mb-5">
                  <img src={t.img} alt={t.name} className="w-11 h-11 rounded-full object-cover border-2 border-border" />
                  <div>
                    <p className="font-semibold text-foreground text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>

                {/* Stars */}
                {!t.isLoss &&
              <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: 5 }).map((_, j) =>
                <Star key={j} size={13} className="text-amber-400 fill-amber-400" />
                )}
                  </div>
              }

                <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">"{t.quote}"</p>

                <div className="flex gap-2 flex-wrap pt-4 border-t border-border/50">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${t.isLoss ? 'bg-red-100 border-red-200 text-red-600' : 'bg-emerald-50 border-emerald-200 text-emerald-600'}`}>
                    {t.result}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                    {t.stake} staked
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────── */}
      <section className="py-32 bg-foreground relative overflow-hidden">
        {/* Amber glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary/15 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-amber-dots opacity-10" />

        <div className="relative container mx-auto px-4 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}>

            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary uppercase tracking-widest mb-7">Ready?</span>
            <h2 className="font-heading text-5xl md:text-7xl font-black text-white mb-6 leading-[0.95]">
              Stop Saying.<br />
              <span className="text-primary">Start Doing.</span>
            </h2>
            <p className="text-lg text-white/50 mb-10 max-w-md mx-auto">
              Your goals don't care about your intentions. Put money on it.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2.5 px-10 py-5 rounded-xl bg-primary text-white font-bold text-lg hover:bg-primary/90 transition-all glow-amber-lg">

              <Zap size={20} className="fill-current" />
              Create Your First Goal
              <ArrowRight size={18} />
            </Link>
            <p className="text-xs text-white/30 mt-5">Free to join. Fee only if you fail.</p>
          </motion.div>
        </div>
      </section>
    </>);

}