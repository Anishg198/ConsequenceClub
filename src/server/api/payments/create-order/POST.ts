import type { Request, Response } from 'express';
import Razorpay from 'razorpay';
import { db } from '../../../db/client.js';
import { goal, transaction } from '../../../db/schema.js';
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
    if (found.status !== 'pending_payment') {
      return res.status(400).json({ error: 'Goal already has a payment' });
    }

    const razorpay = new Razorpay({
      key_id: getSecret('RAZORPAY_KEY_ID') as string,
      key_secret: getSecret('RAZORPAY_KEY_SECRET') as string,
    });

    const amountPaise = Math.round(Number(found.stakeAmount) * 100);

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `goal_${goalId}_${Date.now()}`,
      notes: {
        goalId: String(goalId),
        userId: session.user.id,
        goalTitle: found.title,
      },
    });

    // Record pending transaction
    await db.insert(transaction).values({
      userId: session.user.id,
      goalId: Number(goalId),
      type: 'stake',
      amount: String(found.stakeAmount),
      currency: 'INR',
      status: 'pending',
      razorpayOrderId: order.id,
      description: `Stake for goal: ${found.title}`,
    });

    res.json({
      orderId: order.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: getSecret('RAZORPAY_KEY_ID'),
      goalTitle: found.title,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create payment order', message: String(error) });
  }
}
