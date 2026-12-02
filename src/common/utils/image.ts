import { API_BASE_URL } from '@/config/endpoints';

export const formatImageUrl = (url?: string | null): string => {
  if (!url) return '';
  const legacyPrefix = '/api/v1/MediaFile/view-image/';
  const normalized = url.replace(/\\/g, '/');
  if (/^https?:\/\//i.test(normalized)) {
    const absolute = new URL(normalized);
    if (!absolute.pathname.toLowerCase().startsWith(legacyPrefix.toLowerCase())) return url;
    return `${absolute.origin}/MediaFile/ViewImageWithResize?storagePath=${encodeURIComponent(decodeURIComponent(absolute.pathname.slice(legacyPrefix.length)))}${absolute.search ? '&' + absolute.search.slice(1) : ''}`;
  }
  if (/^(?:data:|blob:)/i.test(normalized)) return url;
  const path = normalized.replace(/^\//, '');
  if (path.toLowerCase().startsWith('mediafile/viewimagewithresize?')) {
    return `${API_BASE_URL}/${path}`;
  }
  const legacyPath = legacyPrefix.slice(1);
  const storagePath = path.toLowerCase().startsWith(legacyPath.toLowerCase())
    ? path.slice(legacyPath.length)
    : path;
  return `${API_BASE_URL}/MediaFile/ViewImageWithResize?storagePath=${encodeURIComponent(storagePath)}`;
};
