import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { pod } from '../../db/schema.js';
import { eq, desc, sql } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const pods = await db
      .select({
        id: pod.id,
        name: pod.name,
        description: pod.description,
        category: pod.category,
        goalDescription: pod.goalDescription,
        minStake: pod.minStake,
        maxMembers: pod.maxMembers,
        durationDays: pod.durationDays,
        checkinFrequency: pod.checkinFrequency,
        status: pod.status,
        startDate: pod.startDate,
        endDate: pod.endDate,
        createdAt: pod.createdAt,
        creatorId: pod.creatorId,
        memberCount: sql<number>`(SELECT COUNT(*) FROM pod_member WHERE pod_member.pod_id = ${pod.id} AND pod_member.status = 'active')`,
        totalStaked: sql<string>`(SELECT COALESCE(SUM(stake_amount), 0) FROM pod_member WHERE pod_member.pod_id = ${pod.id} AND pod_member.status = 'active')`,
      })
      .from(pod)
      .where(eq(pod.isPublic, true))
      .orderBy(desc(pod.createdAt))
      .limit(50);

    res.json(pods);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pods', message: String(error) });
  }
}
