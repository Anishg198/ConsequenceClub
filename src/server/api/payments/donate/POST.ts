import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { goal, transaction, userProfile } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuthSession } from '../../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const { goalId } = req.body;
    if (!goalId) return res.status(400).json({ error: 'goalId is required' });

    const [found] = await db.select().from(goal).where(
      and(eq(goal.id, Number(goalId)), eq(goal.userId, session.user.id))
    );
    if (!found) return res.status(404).json({ error: 'Goal not found' });
    if (found.status !== 'failed') {
      return res.status(400).json({ error: 'Goal must be failed to trigger donation' });
    }

    // Find stake transaction
    const [stakeTx] = await db.select().from(transaction).where(
      and(
        eq(transaction.goalId, Number(goalId)),
        eq(transaction.type, 'stake'),
        eq(transaction.status, 'completed')
      )
    );
    if (!stakeTx) return res.status(400).json({ error: 'No stake transaction found' });

    // Record donation transaction (in real app, trigger actual donation API)
    await db.insert(transaction).values({
      userId: session.user.id,
      goalId: Number(goalId),
      type: 'donation',
      amount: String(stakeTx.amount),
      currency: 'INR',
      status: 'completed',
      description: `Donation to ${found.charityName} for failed goal: ${found.title}`,
    });

    // Update stake tx
    await db.update(transaction).set({ status: 'refunded' }).where(eq(transaction.id, stakeTx.id));

    // Update user profile
    const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id));
    if (profile) {
      await db.update(userProfile).set({
        totalDonated: String(Number(profile.totalDonated) + Number(stakeTx.amount)),
        goalsFailed: (profile.goalsFailed || 0) + 1,
      }).where(eq(userProfile.userId, session.user.id));
    }

    res.json({
      message: `₹${stakeTx.amount} donated to ${found.charityName}`,
      charity: found.charityName,
      amount: stakeTx.amount,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process donation', message: String(error) });
  }
}
