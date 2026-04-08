import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { userProfile } from '../../db/schema.js';
import { getAuth } from '../../../lib/auth/auth.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: new Headers(req.headers as Record<string, string>) });
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { weaknessCategory, notifyEmail, notifyPush, notifyCheckin } = req.body;

    // Upsert profile
    const existing = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id)).limit(1);

    if (existing.length > 0) {
      await db.update(userProfile)
        .set({ weaknessCategory, notifyEmail, notifyPush, notifyCheckin, onboardingComplete: true })
        .where(eq(userProfile.userId, session.user.id));
    } else {
      await db.insert(userProfile).values({
        userId: session.user.id,
        weaknessCategory,
        notifyEmail: notifyEmail ?? true,
        notifyPush: notifyPush ?? true,
        notifyCheckin: notifyCheckin ?? true,
        onboardingComplete: true,
      });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save onboarding data', message: String(error) });
  }
}
