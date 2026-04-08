import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { goal } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuthSession } from '../../../../lib/auth-helpers.js';
import { addDays } from '../../../../lib/date-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const goalId = Number(req.params.goalId);
    const [found] = await db.select().from(goal).where(
      and(eq(goal.id, goalId), eq(goal.userId, session.user.id))
    );

    if (!found) return res.status(404).json({ error: 'Goal not found' });
    if (found.status !== 'pending_payment') {
      return res.status(400).json({ error: 'Goal is not in pending_payment state' });
    }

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
    }).where(eq(goal.id, goalId));

    res.json({ message: 'Goal activated', startDate, endDate });
  } catch (error) {
    res.status(500).json({ error: 'Failed to activate goal', message: String(error) });
  }
}
