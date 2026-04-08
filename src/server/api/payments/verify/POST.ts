import type { Request, Response } from 'express';
import crypto from 'crypto';
import { db } from '../../../db/client.js';
import { goal, transaction, userProfile } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuthSession } from '../../../lib/auth-helpers.js';
import { getSecret } from '#airo/secrets';
import { addDays } from '../../../lib/date-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, goalId } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !goalId) {
      return res.status(400).json({ error: 'Missing payment verification fields' });
    }

    // Verify signature
    const keySecret = getSecret('RAZORPAY_KEY_SECRET') as string;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    // Update transaction
    await db.update(transaction).set({
      status: 'completed',
      razorpayPaymentId,
      razorpaySignature,
    }).where(
      and(
        eq(transaction.razorpayOrderId, razorpayOrderId),
        eq(transaction.userId, session.user.id)
      )
    );

    // Activate goal
    const [found] = await db.select().from(goal).where(
      and(eq(goal.id, Number(goalId)), eq(goal.userId, session.user.id))
    );
    if (!found) return res.status(404).json({ error: 'Goal not found' });

    const startDate = new Date();
    const endDate = addDays(startDate, found.durationDays);
    const nextCheckinDue = found.checkinFrequency === 'daily'
      ? addDays(startDate, 1)
      : addDays(startDate, 7);

    await db.update(goal).set({
      status: 'active',
      startDate,
      endDate,
      nextCheckinDue,
    }).where(eq(goal.id, Number(goalId)));

    // Update user profile totals
    const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id));
    if (profile) {
      await db.update(userProfile).set({
        totalStaked: String(Number(profile.totalStaked) + Number(found.stakeAmount)),
      }).where(eq(userProfile.userId, session.user.id));
    }

    res.json({ message: 'Payment verified, goal activated', goalId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify payment', message: String(error) });
  }
}
