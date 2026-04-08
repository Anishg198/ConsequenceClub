// Stub: reads secrets from environment variables
export function getSecret(key: string): string | undefined {
  return process.env[key];
}

export function requestSecrets(_keys: string[]): void {
  // no-op in local dev
}
