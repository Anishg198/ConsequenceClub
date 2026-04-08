import mysql from 'mysql2/promise';
import { randomUUID } from 'crypto';

const pool = mysql.createPool({
  host: '127.0.0.1',
  port: 3306,
  user: 'ccclub',
  password: 'ccclub123',
  database: 'consequenceclub',
});

const db = pool;

// ── Seed users ────────────────────────────────────────────────────────────────
const users = [
  { id: randomUUID(), name: 'Rohit Sharma', email: 'rohit@seed.dev' },
  { id: randomUUID(), name: 'Priya Nair',   email: 'priya@seed.dev' },
  { id: randomUUID(), name: 'Arjun Mehta',  email: 'arjun@seed.dev' },
  { id: randomUUID(), name: 'Sneha Iyer',   email: 'sneha@seed.dev' },
  { id: randomUUID(), name: 'Karan Patel',  email: 'karan@seed.dev' },
];

for (const u of users) {
  await db.execute(
    `INSERT IGNORE INTO \`user\` (id, name, email, email_verified) VALUES (?, ?, ?, 1)`,
    [u.id, u.name, u.email]
  );
  await db.execute(
    `INSERT IGNORE INTO user_profile (user_id, onboarding_complete) VALUES (?, 1)`,
    [u.id]
  );
}
console.log('✓ Users seeded');

// ── Seed goals ────────────────────────────────────────────────────────────────
const goalsData = [
  { user: users[0], title: 'Run 5km every morning', category: 'fitness',      stake: 2000, charity: 'PETA India',      days: 30, streak: 14, checkins: 14 },
  { user: users[1], title: 'Read 20 pages daily',   category: 'learning',     stake: 1000, charity: 'Pratham',         days: 21, streak: 7,  checkins: 7  },
  { user: users[2], title: 'Save ₹500 every week',  category: 'finance',      stake: 5000, charity: 'CRY India',       days: 60, streak: 3,  checkins: 3  },
  { user: users[3], title: 'Meditate 15 min daily', category: 'health',       stake: 1500, charity: 'HelpAge India',   days: 30, streak: 21, checkins: 21 },
  { user: users[4], title: 'No social media before 10am', category: 'productivity', stake: 3000, charity: 'Goonj',    days: 21, streak: 5,  checkins: 5  },
  { user: users[0], title: 'Learn Spanish 30 min/day',    category: 'learning',     stake: 2500, charity: 'Pratham',  days: 90, streak: 10, checkins: 10 },
  { user: users[1], title: 'Gym 4x per week',             category: 'fitness',      stake: 4000, charity: 'PETA India', days: 60, streak: 8, checkins: 8  },
];

const goalIds = [];
const now = new Date();
for (const g of goalsData) {
  const start = new Date(now - g.checkins * 24 * 60 * 60 * 1000);
  const end   = new Date(start.getTime() + g.days * 24 * 60 * 60 * 1000);
  const [res] = await db.execute(
    `INSERT INTO goal
       (user_id, title, category, stake_amount, charity_id, charity_name,
        duration_days, checkin_frequency, verification_method, status,
        current_streak, longest_streak, total_checkins, start_date, end_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'daily', 'self', 'active', ?, ?, ?, ?, ?)`,
    [g.user.id, g.title, g.category, g.stake, g.charity.toLowerCase().replace(/ /g,'_'),
     g.charity, g.days, g.streak, g.streak, g.checkins, start, end]
  );
  goalIds.push(res.insertId);
}
console.log('✓ Goals seeded');

// ── Seed pods ─────────────────────────────────────────────────────────────────
const podsData = [
  {
    creator: users[0], name: '30-Day Fitness Grind',
    desc: 'Commit to daily workouts for 30 days. Miss a day, your money goes to charity.',
    category: 'fitness', goalDesc: 'Exercise at least 45 minutes every day',
    minStake: 1000, days: 30, members: [users[1], users[2], users[3]],
  },
  {
    creator: users[1], name: 'Deep Work Squad',
    desc: 'No distractions. 4 hours of deep work daily. Accountability through numbers.',
    category: 'productivity', goalDesc: 'Complete 4 hours of focused, distraction-free work each day',
    minStake: 2000, days: 21, members: [users[0], users[4]],
  },
  {
    creator: users[2], name: 'Reading Club — 1 Book/Month',
    desc: 'Read at least 20 pages daily. Weekly check-ins. Finish 1 book per month.',
    category: 'learning', goalDesc: 'Read 20 pages minimum every single day',
    minStake: 500, days: 30, members: [users[3], users[4], users[1]],
  },
  {
    creator: users[3], name: 'Finance Discipline Pod',
    desc: 'Track every rupee. Save your weekly target. No impulse buys.',
    category: 'finance', goalDesc: 'Log all expenses and hit weekly savings target',
    minStake: 1500, days: 60, members: [users[0]],
  },
  {
    creator: users[4], name: 'Digital Detox Challenge',
    desc: 'No social media until 10am. Phone off during meals. Reclaim your attention.',
    category: 'health', goalDesc: 'No social media before 10am and no phone during meals',
    minStake: 1000, days: 21, members: [users[1], users[2]],
  },
];

for (const p of podsData) {
  const [res] = await db.execute(
    `INSERT INTO pod
       (creator_id, name, description, category, goal_description,
        min_stake, max_members, duration_days, checkin_frequency, is_public, status)
     VALUES (?, ?, ?, ?, ?, ?, 20, ?, 'daily', 1, 'open')`,
    [p.creator.id, p.name, p.desc, p.category, p.goalDesc, p.minStake, p.days]
  );
  const podId = res.insertId;

  // Add creator as member
  await db.execute(
    `INSERT INTO pod_member (pod_id, user_id, stake_amount, status, current_streak, total_checkins)
     VALUES (?, ?, ?, 'active', ?, ?)`,
    [podId, p.creator.id, p.minStake, Math.floor(Math.random() * 10) + 3, Math.floor(Math.random() * 10) + 3]
  );

  // Add other members
  for (const m of p.members) {
    await db.execute(
      `INSERT INTO pod_member (pod_id, user_id, stake_amount, status, current_streak, total_checkins)
       VALUES (?, ?, ?, 'active', ?, ?)`,
      [podId, m.id, p.minStake, Math.floor(Math.random() * 8) + 1, Math.floor(Math.random() * 8) + 1]
    );
  }
}
console.log('✓ Pods seeded');

await pool.end();
console.log('\n🎉 Seed complete!');
