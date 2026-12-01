import { API_BASE_URL } from '@/config/endpoints';
export const formatImageUrl = (url?: string | null): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image/')) {
    return url;
  }
  const baseUrl = API_BASE_URL;
  const mediaRoutePrefix = 'api/v1/MediaFile/view-image/';
  let normalizedUrl = url.replace(/\\/g, '/').replace(/^\//, '');
  if (!normalizedUrl.startsWith(mediaRoutePrefix)) {
    normalizedUrl = `${mediaRoutePrefix}${normalizedUrl}`;
  }
  return `${baseUrl.replace(/\/$/, '')}/${normalizedUrl}`;
};
