import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { pod, podMember, user } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const podId = Number(req.params.podId);

    const [found] = await db.select().from(pod).where(eq(pod.id, podId));
    if (!found) return res.status(404).json({ error: 'Pod not found' });

    // Get members with user info
    const members = await db
      .select({
        id: podMember.id,
        userId: podMember.userId,
        userName: user.name,
        userImage: user.image,
        stakeAmount: podMember.stakeAmount,
        status: podMember.status,
        currentStreak: podMember.currentStreak,
        longestStreak: podMember.longestStreak,
        totalCheckins: podMember.totalCheckins,
        missedCheckins: podMember.missedCheckins,
        joinedAt: podMember.joinedAt,
      })
      .from(podMember)
      .innerJoin(user, eq(podMember.userId, user.id))
      .where(eq(podMember.podId, podId))
      .orderBy(desc(podMember.currentStreak));

    const totalStaked = members.reduce((sum, m) => sum + Number(m.stakeAmount), 0);

    res.json({
      ...found,
      members,
      memberCount: members.length,
      totalStaked: String(totalStaked),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pod', message: String(error) });
  }
}
