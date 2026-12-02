import type { AppRouteRecord } from '@/types/router';
import { dashboardRoutes } from '@/router/modules/dashboard';
import { salesRoutes } from '@/router/modules/sales';
import { contractRoutes } from '@/router/modules/contract';
import { adminServiceRoutes } from '@/router/modules/admin-service';
import { reportingRoutes } from '@/router/modules/reporting';
import { hrRoutes } from '@/router/modules/hr';
import { authorizationRoutes } from '@/router/modules/authorization';

export const adminMenu: AppRouteRecord[] = [
  dashboardRoutes,
  salesRoutes,
  contractRoutes,
  adminServiceRoutes,
  reportingRoutes,
  hrRoutes,
  authorizationRoutes,
];

export default adminMenu;
