import type { Request } from 'express';
import { getAuth } from '../../lib/auth/auth.js';

export async function getAuthSession(req: Request) {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: new Headers(req.headers as Record<string, string>),
    });
    return session;
  } catch {
    return null;
  }
}
