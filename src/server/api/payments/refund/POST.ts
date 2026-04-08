import type { Request, Response } from 'express';
import Razorpay from 'razorpay';
import { db } from '../../../db/client.js';
import { goal, transaction, userProfile } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuthSession } from '../../../lib/auth-helpers.js';
import { getSecret } from '#airo/secrets';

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
    if (found.status !== 'completed') {
      return res.status(400).json({ error: 'Goal must be completed to refund' });
    }

    // Find the stake transaction
    const [stakeTx] = await db.select().from(transaction).where(
      and(
        eq(transaction.goalId, Number(goalId)),
        eq(transaction.type, 'stake'),
        eq(transaction.status, 'completed')
      )
    );
    if (!stakeTx || !stakeTx.razorpayPaymentId) {
      return res.status(400).json({ error: 'No completed stake transaction found' });
    }

    const razorpay = new Razorpay({
      key_id: getSecret('RAZORPAY_KEY_ID') as string,
      key_secret: getSecret('RAZORPAY_KEY_SECRET') as string,
    });

    const amountPaise = Math.round(Number(stakeTx.amount) * 100);

    const refund = await razorpay.payments.refund(stakeTx.razorpayPaymentId, {
      amount: amountPaise,
      notes: { reason: 'Goal completed successfully', goalId: String(goalId) },
    });

    // Record refund transaction
    await db.insert(transaction).values({
      userId: session.user.id,
      goalId: Number(goalId),
      type: 'refund',
      amount: String(stakeTx.amount),
      currency: 'INR',
      status: 'completed',
      razorpayPaymentId: refund.id,
      description: `Refund for completed goal: ${found.title}`,
    });

    // Update stake tx status
    await db.update(transaction).set({ status: 'refunded' }).where(eq(transaction.id, stakeTx.id));

    // Update user profile
    const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id));
    if (profile) {
      await db.update(userProfile).set({
        totalRefunded: String(Number(profile.totalRefunded) + Number(stakeTx.amount)),
        goalsCompleted: (profile.goalsCompleted || 0) + 1,
      }).where(eq(userProfile.userId, session.user.id));
    }

    res.json({ message: 'Refund initiated', refundId: refund.id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process refund', message: String(error) });
  }
}
