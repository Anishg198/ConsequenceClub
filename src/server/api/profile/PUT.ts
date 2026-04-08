import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { user, userProfile } from '../../db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuthSession } from '../../lib/auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuthSession(req);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const { name, bio, weaknessCategory, notifyEmail, notifyPush, notifyCheckin } = req.body;

    // Update user name
    if (name) {
      await db.update(user).set({ name }).where(eq(user.id, session.user.id));
    }

    // Upsert profile
    const [existing] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id));

    if (existing) {
      await db.update(userProfile).set({
        bio: bio ?? existing.bio,
        weaknessCategory: weaknessCategory ?? existing.weaknessCategory,
        notifyEmail: notifyEmail ?? existing.notifyEmail,
        notifyPush: notifyPush ?? existing.notifyPush,
        notifyCheckin: notifyCheckin ?? existing.notifyCheckin,
      }).where(eq(userProfile.userId, session.user.id));
    } else {
      await db.insert(userProfile).values({
        userId: session.user.id,
        bio,
        weaknessCategory,
        notifyEmail: notifyEmail ?? true,
        notifyPush: notifyPush ?? true,
        notifyCheckin: notifyCheckin ?? true,
        onboardingComplete: true,
      });
    }

    res.json({ message: 'Profile updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile', message: String(error) });
  }
}
