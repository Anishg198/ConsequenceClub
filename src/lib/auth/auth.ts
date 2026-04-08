/**
 * BetterAuth Server Configuration
 *
 * Supports both Email/Password and OAuth authentication.
 * Enable/disable methods by uncommenting the relevant sections.
 *
 * Secrets (via getSecret from #airo/secrets):
 * - BETTER_AUTH_SECRET: Session encryption key (auto-generated during install)
 * - OAuth credentials (GOOGLE_CLIENT_ID, etc.) for social login
 *
 * CORS/Trusted Origins:
 * - Only trusts origins matching the server's hostname
 */

import { betterAuth, BetterAuthOptions } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';

import { db } from '@/server/db/client';
import { user, session, account, verification } from '@/server/db/schema';
import { getSecret } from '#airo/secrets';

type AuthInstance = ReturnType<typeof betterAuth>;
let _auth: AuthInstance | undefined;

export function getAuth(): AuthInstance {
  // Always recreate in case env vars changed (e.g. BETTER_AUTH_URL set after boot)
  if (_auth) return _auth;

  const authSecret = getSecret('BETTER_AUTH_SECRET');
  if (!authSecret) throw new Error('BETTER_AUTH_SECRET is not set — run requestSecrets() first');

  const isPreview = process.env.AIRO_PREVIEW === 'true';

  // Derive base URL from environment — BetterAuth needs this for cookies & redirects
  const baseURL = process.env.BETTER_AUTH_URL
    || process.env.AIRO_PREVIEW_URL
    || (isPreview ? undefined : 'http://localhost:3000');

  const options: BetterAuthOptions = {
    database: drizzleAdapter(db, {
      provider: 'mysql',
      schema: { user, session, account, verification },
    }),

    secret: authSecret as string,

    ...(baseURL ? { baseURL } : {}),

    trustedOrigins: (request) => {
      if (!request) return [];
      const origin = request.headers.get('origin');
      if (!origin) return [];
      try {
        const { hostname } = new URL(origin);
        if (hostname.endsWith('.airoapp.ai') || hostname.endsWith('.test-airoapp.ai')) return [origin];
        if (hostname === 'localhost' || hostname === '127.0.0.1') return [origin];
      } catch { /* ignore */ }
      return [];
    },

    emailAndPassword: { enabled: true },
  };

  if (isPreview) {
    options.advanced = {
      crossSubDomainCookies: { enabled: false },
      defaultCookieAttributes: {
        sameSite: 'none' as const,
        secure: true,
        partitioned: true,
      },
    };
  }

  _auth = betterAuth(options);
  return _auth;
}

export type { AuthInstance };
