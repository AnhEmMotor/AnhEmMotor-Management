import type { RouteLocationNormalizedLoaded } from 'vue-router';
import type { PageGuideConfig } from './types';
import { accountantGuides } from './accountant';
import { adminGuides } from './admin';
import { factoryGuides } from './factory';
import { marketingGuides } from './marketing';
import { orderGuides } from './order';
import { warehouseGuides } from './warehouse';

export type { PageGuideConfig, PageGuideStep } from './types';

export const pageGuidesMap: Record<string, PageGuideConfig> = {
  ...accountantGuides,
  ...adminGuides,
  ...factoryGuides,
  ...marketingGuides,
  ...orderGuides,
  ...warehouseGuides,
};

/**
 * Normalize dynamic vue-router matched path (e.g. '/Order/management/returns/detail/123' -> '/Order/management/returns/detail/:id?')
 */
export function resolvePageGuide(route: RouteLocationNormalizedLoaded): PageGuideConfig | null {
  if (pageGuidesMap[route.path]) {
    return pageGuidesMap[route.path];
  }

  for (let i = route.matched.length - 1; i >= 0; i--) {
    const matchedPath = route.matched[i]?.path;
    if (matchedPath && pageGuidesMap[matchedPath]) {
      return pageGuidesMap[matchedPath];
    }
  }

  const normalizedPath = route.path.replace(/\/+$/, '');
  if (pageGuidesMap[normalizedPath]) {
    return pageGuidesMap[normalizedPath];
  }

  return null;
}
