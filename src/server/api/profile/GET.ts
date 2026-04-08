import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { user, userProfile, goal, transaction } from '../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getAuthSession } from '../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const [userData] = await db.select().from(user).where(eq(user.id, session.user.id));
    const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id));

    const recentGoals = await db.select().from(goal)
      .where(eq(goal.userId, session.user.id))
      .orderBy(desc(goal.createdAt))
      .limit(5);

    const recentTransactions = await db.select().from(transaction)
      .where(eq(transaction.userId, session.user.id))
      .orderBy(desc(transaction.createdAt))
      .limit(10);

    res.json({
      user: userData,
      profile: profile || null,
      recentGoals,
      recentTransactions,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile', message: String(error) });
  }
}
