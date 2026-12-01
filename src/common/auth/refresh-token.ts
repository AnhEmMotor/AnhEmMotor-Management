import axios from 'axios';
import { API_BASE_URL } from '@/config/endpoints';

let pendingRefresh: Promise<string> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function requestAccessToken(): Promise<string> {
  const response = await axios.post<unknown>(
    `${API_BASE_URL}/api/v1/auth/refresh-token`,
    {},
    {
      withCredentials: import.meta.env.VITE_WITH_CREDENTIALS !== 'false',
      timeout: 60_000,
    }
  );
  const body = response.data;
  const nestedToken = isRecord(body) && isRecord(body.data) ? body.data.accessToken : undefined;
  const accessToken = nestedToken || (isRecord(body) ? body.accessToken : undefined);
  if (typeof accessToken !== 'string' || !accessToken.trim()) {
    throw new Error('Invalid refresh-token response');
  }
  return accessToken;
}

export function refreshAccessToken(): Promise<string> {
  pendingRefresh ??= requestAccessToken().finally(() => {
    pendingRefresh = undefined;
  });
  return pendingRefresh;
}
