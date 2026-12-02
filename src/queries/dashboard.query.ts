import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import {
  fetchDashboardKpis,
  fetchDashboardStats,
  fetchWorkshopDashboardOverview,
  fetchCustomerAnalytics,
  fetchWarehouseOverview,
  fetchMonthlyRevenueProfit,
  fetchRevenueByCategory,
  fetchRecentAuditLogs,
} from '@/api/dashboard.api';
import { fetchGetUserList } from '@/api/auth/system-manage.api';

const DASHBOARD_STALE_TIME = 60_000;

export const dashboardKeys = {
  all: ['admin-dashboard'] as const,
  kpis: (period: string) => [...dashboardKeys.all, 'kpis', period] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
  workshopOverview: () => [...dashboardKeys.all, 'workshop-overview'] as const,
  customerAnalytics: () => [...dashboardKeys.all, 'customer-analytics'] as const,
  warehouseOverview: () => [...dashboardKeys.all, 'warehouse-overview'] as const,
  monthlyRevenueProfit: (months: number) =>
    [...dashboardKeys.all, 'monthly-revenue-profit', months] as const,
  revenueByCategory: (startDate: string, endDate: string) =>
    [...dashboardKeys.all, 'revenue-by-category', startDate, endDate] as const,
  userCount: () => [...dashboardKeys.all, 'user-count'] as const,
  recentAuditLogs: (limit: number) =>
    [...dashboardKeys.all, 'recent-audit-logs', limit] as const,
};

export function useDashboardKpisQuery(period: MaybeRefOrGetter<string | undefined>) {
  const normalizedPeriod = computed(() => toValue(period) || 'month');
  return useQuery({
    queryKey: computed(() => dashboardKeys.kpis(normalizedPeriod.value)),
    queryFn: () => fetchDashboardKpis(normalizedPeriod.value).catch(() => null),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useDashboardStatsQuery() {
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn: () => fetchDashboardStats().catch(() => null),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useWorkshopOverviewQuery() {
  return useQuery({
    queryKey: dashboardKeys.workshopOverview(),
    queryFn: () => fetchWorkshopDashboardOverview().catch(() => null),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useCustomerAnalyticsQuery() {
  return useQuery({
    queryKey: dashboardKeys.customerAnalytics(),
    queryFn: () => fetchCustomerAnalytics().catch(() => null),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useWarehouseOverviewQuery() {
  return useQuery({
    queryKey: dashboardKeys.warehouseOverview(),
    queryFn: () => fetchWarehouseOverview().catch(() => null),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useMonthlyRevenueProfitQuery(months = 12) {
  return useQuery({
    queryKey: dashboardKeys.monthlyRevenueProfit(months),
    queryFn: () => fetchMonthlyRevenueProfit(months).catch(() => []),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useRevenueByCategoryQuery(startDate = '', endDate = '') {
  return useQuery({
    queryKey: dashboardKeys.revenueByCategory(startDate, endDate),
    queryFn: () => fetchRevenueByCategory(startDate, endDate).catch(() => []),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useUserCountQuery() {
  return useQuery({
    queryKey: dashboardKeys.userCount(),
    queryFn: () => fetchGetUserList({ Page: 1, PageSize: 1 }).catch(() => null),
    staleTime: DASHBOARD_STALE_TIME,
  });
}

export function useRecentAuditLogsQuery(limit = 20) {
  return useQuery({
    queryKey: dashboardKeys.recentAuditLogs(limit),
    queryFn: () => fetchRecentAuditLogs(limit).catch(() => []),
    staleTime: DASHBOARD_STALE_TIME,
  });
}
