import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { pod } from '../../db/schema.js';
import { getAuthSession } from '../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const {
      name, description, category, goalDescription,
      minStake = 500, maxMembers = 20, durationDays,
      checkinFrequency = 'daily', isPublic = true,
    } = req.body;

    if (!name || !category || !goalDescription || !durationDays) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await db.insert(pod).values({
      creatorId: session.user.id,
      name,
      description,
      category,
      goalDescription,
      minStake: String(minStake),
      maxMembers: Number(maxMembers),
      durationDays: Number(durationDays),
      checkinFrequency,
      isPublic,
      status: 'open',
    });

    res.status(201).json({ id: (result as any).insertId, message: 'Pod created' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create pod', message: String(error) });
  }
}
