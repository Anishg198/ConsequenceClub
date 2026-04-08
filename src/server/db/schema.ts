import {
  mysqlTable,
  int,
  varchar,
  text,
  timestamp,
  boolean,
  decimal,
  mysqlEnum,
} from 'drizzle-orm/mysql-core';

// ── BetterAuth required tables ────────────────────────────────────────────────

export const user = mysqlTable('user', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: varchar('image', { length: 512 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
});

export const session = mysqlTable('session', {
  id: varchar('id', { length: 36 }).primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: varchar('token', { length: 512 }).notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
  ipAddress: varchar('ip_address', { length: 255 }),
  userAgent: varchar('user_agent', { length: 512 }),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
});

export const account = mysqlTable('account', {
  id: varchar('id', { length: 36 }).primaryKey(),
  accountId: varchar('account_id', { length: 255 }).notNull(),
  providerId: varchar('provider_id', { length: 255 }).notNull(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: varchar('scope', { length: 512 }),
  password: varchar('password', { length: 512 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
});

export const verification = mysqlTable('verification', {
  id: varchar('id', { length: 36 }).primaryKey(),
  identifier: varchar('identifier', { length: 255 }).notNull(),
  value: varchar('value', { length: 512 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ── App tables ────────────────────────────────────────────────────────────────

export const userProfile = mysqlTable('user_profile', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: 'cascade' }),
  weaknessCategory: varchar('weakness_category', { length: 100 }),
  bio: text('bio'),
  avatarUrl: varchar('avatar_url', { length: 512 }),
  notifyEmail: boolean('notify_email').notNull().default(true),
  notifyPush: boolean('notify_push').notNull().default(true),
  notifyCheckin: boolean('notify_checkin').notNull().default(true),
  onboardingComplete: boolean('onboarding_complete').notNull().default(false),
  totalStaked: decimal('total_staked', { precision: 10, scale: 2 }).notNull().default('0.00'),
  totalRefunded: decimal('total_refunded', { precision: 10, scale: 2 }).notNull().default('0.00'),
  totalDonated: decimal('total_donated', { precision: 10, scale: 2 }).notNull().default('0.00'),
  goalsCompleted: int('goals_completed').notNull().default(0),
  goalsFailed: int('goals_failed').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ── Pods ──────────────────────────────────────────────────────────────────────

export const pod = mysqlTable('pod', {
  id: int('id').primaryKey().autoincrement(),
  creatorId: varchar('creator_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 100 }).notNull(),
  goalDescription: text('goal_description').notNull(),
  minStake: decimal('min_stake', { precision: 10, scale: 2 }).notNull().default('500.00'),
  maxMembers: int('max_members').notNull().default(20),
  durationDays: int('duration_days').notNull(),
  checkinFrequency: mysqlEnum('checkin_frequency', ['daily', 'weekly']).notNull().default('daily'),
  isPublic: boolean('is_public').notNull().default(true),
  status: mysqlEnum('status', ['open', 'active', 'completed', 'cancelled']).notNull().default('open'),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const podMember = mysqlTable('pod_member', {
  id: int('id').primaryKey().autoincrement(),
  podId: int('pod_id')
    .notNull()
    .references(() => pod.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  stakeAmount: decimal('stake_amount', { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum('status', ['active', 'completed', 'failed', 'left']).notNull().default('active'),
  currentStreak: int('current_streak').notNull().default(0),
  longestStreak: int('longest_streak').notNull().default(0),
  totalCheckins: int('total_checkins').notNull().default(0),
  missedCheckins: int('missed_checkins').notNull().default(0),
  joinedAt: timestamp('joined_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ── Goals ─────────────────────────────────────────────────────────────────────

export const goal = mysqlTable('goal', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  podId: int('pod_id').references(() => pod.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 100 }).notNull(),
  stakeAmount: decimal('stake_amount', { precision: 10, scale: 2 }).notNull(),
  charityId: varchar('charity_id', { length: 100 }).notNull(),
  charityName: varchar('charity_name', { length: 255 }).notNull(),
  durationDays: int('duration_days').notNull(),
  checkinFrequency: mysqlEnum('checkin_frequency', ['daily', 'weekly']).notNull().default('daily'),
  verificationMethod: mysqlEnum('verification_method', ['self', 'photo', 'peer']).notNull().default('self'),
  status: mysqlEnum('status', ['pending_payment', 'active', 'completed', 'failed', 'cancelled']).notNull().default('pending_payment'),
  currentStreak: int('current_streak').notNull().default(0),
  longestStreak: int('longest_streak').notNull().default(0),
  totalCheckins: int('total_checkins').notNull().default(0),
  missedCheckins: int('missed_checkins').notNull().default(0),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  nextCheckinDue: timestamp('next_checkin_due'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ── Check-ins ─────────────────────────────────────────────────────────────────

export const checkin = mysqlTable('checkin', {
  id: int('id').primaryKey().autoincrement(),
  goalId: int('goal_id')
    .notNull()
    .references(() => goal.id, { onDelete: 'cascade' }),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  note: text('note'),
  photoUrl: varchar('photo_url', { length: 512 }),
  status: mysqlEnum('status', ['completed', 'missed', 'pending']).notNull().default('completed'),
  checkinDate: timestamp('checkin_date').notNull().defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
});

// ── Transactions ──────────────────────────────────────────────────────────────

export const transaction = mysqlTable('transaction', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 36 })
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  goalId: int('goal_id').references(() => goal.id, { onDelete: 'set null' }),
  type: mysqlEnum('type', ['stake', 'refund', 'donation', 'fee']).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 10 }).notNull().default('INR'),
  status: mysqlEnum('status', ['pending', 'completed', 'failed', 'refunded']).notNull().default('pending'),
  razorpayOrderId: varchar('razorpay_order_id', { length: 255 }),
  razorpayPaymentId: varchar('razorpay_payment_id', { length: 255 }),
  razorpaySignature: varchar('razorpay_signature', { length: 512 }),
  description: varchar('description', { length: 512 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});
