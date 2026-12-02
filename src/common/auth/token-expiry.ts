export function isAccessTokenExpiring(token: string, now = Date.now()): boolean {
  try {
    const payload = token.split('.')[1];
    if (!payload) return true;
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')));
    return typeof exp !== 'number' || exp * 1000 <= now + 30_000;
  } catch {
    return true;
  }
}
