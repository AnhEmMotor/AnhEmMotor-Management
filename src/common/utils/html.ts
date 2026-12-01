import DOMPurify from 'dompurify';

export function escapeHtml(value: string | number | null | undefined): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}

export function sanitizeHtml(value: unknown): string {
  if (typeof value !== 'string') return '';
  return DOMPurify.sanitize(value, { USE_PROFILES: { html: true } });
}

export function sanitizeSvg(value: unknown): string {
  if (typeof value !== 'string') return '';
  return DOMPurify.sanitize(value, { USE_PROFILES: { svg: true, svgFilters: true } });
}
