import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { goal } from '../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getAuthSession } from '../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const goals = await db
      .select()
      .from(goal)
      .where(eq(goal.userId, session.user.id))
      .orderBy(desc(goal.createdAt));

    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch goals', message: String(error) });
  }
}
