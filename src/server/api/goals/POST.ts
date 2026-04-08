import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { goal } from '../../db/schema.js';
import { getAuthSession } from '../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const {
      title, description, category, stakeAmount, charityId, charityName,
      durationDays, checkinFrequency = 'daily', verificationMethod = 'self', podId,
    } = req.body;

    if (!title || !category || !stakeAmount || !charityId || !charityName || !durationDays) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await db.insert(goal).values({
      userId: session.user.id,
      podId: podId || null,
      title,
      description,
      category,
      stakeAmount: String(stakeAmount),
      charityId,
      charityName,
      durationDays: Number(durationDays),
      checkinFrequency,
      verificationMethod,
      status: 'pending_payment',
    });

    const insertId = Array.isArray(result) ? (result[0] as any).insertId : (result as any).insertId;
    res.status(201).json({ id: insertId, message: 'Goal created' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create goal', message: String(error) });
  }
}
