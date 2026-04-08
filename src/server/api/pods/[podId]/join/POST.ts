import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { pod, podMember } from '../../../../db/schema.js';
import { eq, and, sql } from 'drizzle-orm';
import { getAuthSession } from '../../../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const podId = Number(req.params.podId);
    const { stakeAmount } = req.body;

    const [found] = await db.select().from(pod).where(eq(pod.id, podId));
    if (!found) return res.status(404).json({ error: 'Pod not found' });
    if (found.status !== 'open') return res.status(400).json({ error: 'Pod is not open for joining' });

    // Check already a member
    const [existing] = await db.select().from(podMember).where(
      and(eq(podMember.podId, podId), eq(podMember.userId, session.user.id))
    );
    if (existing) return res.status(400).json({ error: 'Already a member of this pod' });

    // Check member count
    const [{ count }] = await db.select({ count: sql<number>`COUNT(*)` })
      .from(podMember).where(eq(podMember.podId, podId));
    if (Number(count) >= found.maxMembers) {
      return res.status(400).json({ error: 'Pod is full' });
    }

    const stake = Number(stakeAmount) || Number(found.minStake);
    if (stake < Number(found.minStake)) {
      return res.status(400).json({ error: `Minimum stake is ₹${found.minStake}` });
    }

    await db.insert(podMember).values({
      podId,
      userId: session.user.id,
      stakeAmount: String(stake),
      status: 'active',
    });

    res.json({ message: 'Joined pod successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to join pod', message: String(error) });
  }
}
