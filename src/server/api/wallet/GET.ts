import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { transaction, userProfile } from '../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getAuthSession } from '../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id));

    const transactions = await db.select().from(transaction)
      .where(eq(transaction.userId, session.user.id))
      .orderBy(desc(transaction.createdAt))
      .limit(50);

    res.json({
      summary: {
        totalStaked: profile?.totalStaked || '0.00',
        totalRefunded: profile?.totalRefunded || '0.00',
        totalDonated: profile?.totalDonated || '0.00',
        goalsCompleted: profile?.goalsCompleted || 0,
        goalsFailed: profile?.goalsFailed || 0,
      },
      transactions,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch wallet', message: String(error) });
  }
}
