import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { goal, checkin } from '../../../db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import { getAuthSession } from '../../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const goalId = Number(req.params.goalId);
    const [found] = await db.select().from(goal).where(
      and(eq(goal.id, goalId), eq(goal.userId, session.user.id))
    );

    if (!found) return res.status(404).json({ error: 'Goal not found' });

    const checkins = await db.select().from(checkin)
      .where(eq(checkin.goalId, goalId))
      .orderBy(desc(checkin.checkinDate))
      .limit(30);

    res.json({ ...found, checkins });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch goal', message: String(error) });
  }
}
