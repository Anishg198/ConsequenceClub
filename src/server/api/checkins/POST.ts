import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { checkin, goal } from '../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuthSession } from '../../lib/auth-helpers.js';
import { addDays } from '../../lib/date-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const { goalId, note, photoUrl } = req.body;
    if (!goalId) return res.status(400).json({ error: 'goalId is required' });

    // Verify goal belongs to user and is active
    const [found] = await db.select().from(goal).where(
      and(eq(goal.id, Number(goalId)), eq(goal.userId, session.user.id))
    );
    if (!found) return res.status(404).json({ error: 'Goal not found' });
    if (found.status !== 'active') return res.status(400).json({ error: 'Goal is not active' });

    // Insert checkin
    await db.insert(checkin).values({
      goalId: Number(goalId),
      userId: session.user.id,
      note: note || null,
      photoUrl: photoUrl || null,
      status: 'completed',
      checkinDate: new Date(),
    });

    // Update goal streak + next checkin due
    const newStreak = (found.currentStreak || 0) + 1;
    const longestStreak = Math.max(newStreak, found.longestStreak || 0);
    const nextCheckinDue = found.checkinFrequency === 'daily'
      ? addDays(new Date(), 1)
      : addDays(new Date(), 7);

    // Check if goal is complete
    const totalCheckins = (found.totalCheckins || 0) + 1;
    const requiredCheckins = found.checkinFrequency === 'daily'
      ? found.durationDays
      : Math.ceil(found.durationDays / 7);

    const isComplete = totalCheckins >= requiredCheckins;

    await db.update(goal).set({
      currentStreak: newStreak,
      longestStreak,
      totalCheckins,
      nextCheckinDue: isComplete ? null : nextCheckinDue,
      status: isComplete ? 'completed' : 'active',
    }).where(eq(goal.id, Number(goalId)));

    res.json({
      message: 'Check-in recorded',
      streak: newStreak,
      isComplete,
      nextCheckinDue: isComplete ? null : nextCheckinDue,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record check-in', message: String(error) });
  }
}
