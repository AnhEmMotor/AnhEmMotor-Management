import request from '@/common/utils/http';
import type * as Statistical from '@/types/api/statistical';

export interface DashboardKpi {
  totalIncome: number;
  totalExpense: number;
  grossProfit: number;
  netProfit: number;
  incomeChangePercent: number;
  expenseChangePercent: number;
  grossProfitChangePercent: number;
  netProfitChangePercent: number;
}

export interface DashboardKpisCard {
  label: string;
  value: number;
  change: number;
  icon: string;
  unit: string;
}

export interface DashboardKpisData {
  period: string;
  startDate: string;
  endDate: string;
  cards: DashboardKpisCard[];
  alerts?: any;
}

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

export interface MonthlyRevenueProfit {
  reportMonth: Date;
  totalRevenue: number;
  totalProfit: number;
  hasZeroCostPrice: boolean;
}

export const fetchDashboardKpis = (period: string = 'month') => {
  return request.get<DashboardKpisData>({
    url: '/Analytics/GetKpis',
    params: { period },
  });
};

export const fetchDashboardSummary = (start: Date, end: Date) => {
  return request.get<any>({
    url: '/Analytics/GetSummary',
    params: { start, end },
  });
};

export const fetchMonthlyRevenueProfit = (months?: number) => {
  return request.get<MonthlyRevenueProfit[]>({
    url: '/Statistics/GetMonthlyRevenueProfit',
    params: { months },
  });
};

export const fetchStaffPerformance = (start: Date, end: Date) => {
  return request.get<any>({
    url: '/Analytics/GetStaff',
    params: { start, end },
  });
};

export const fetchRecentTransactions = (limit?: number) => {
  return request.get<any>({
    url: '/Analytics/GetRecentTransactions',
    params: { limit },
  });
};

export interface RevenueByCategoryItem {
  categoryName: string;
  revenue: number;
  percentage: number;
}

export const fetchRevenueByCategory = (start?: string, end?: string) => {
  return request.get<RevenueByCategoryItem[]>({
    url: '/Statistics/GetRevenueByCategory',
    params: {
      start: start || undefined,
      end: end || undefined,
    },
  });
};

export const fetchDailyCategoryRevenue = (days?: number, start?: string, end?: string) => {
  return request.get<{ reportDay: string; categoryName: string; revenue: number }[]>({
    url: '/Statistics/GetDailyCategoryRevenue',
    params: {
      days,
      start: start || undefined,
      end: end || undefined,
    },
  });
};

export const fetchCustomerAnalytics = () => {
  return request.get<{
    kpi: { totalLeads: number; newCustomers: number; hotLeads: number };
    leads: any[];
  }>({
    url: '/Statistics/GetCustomerAnalytics',
  });
};

export const fetchDashboardStats = () => {
  return request.get<{
    newCustomersCount: number;
    monthlyVehiclesSold: number;
    currentInventoryCount: number;
    pendingOrdersCount: number;
  }>({
    url: '/Statistics/GetDashboardStats',
  });
};

export const statisticsApi = {
  getDashboardOverview() {
    return request.get<Statistical.AdminDashboardOverviewResponse>({
      url: '/Statistics/GetAdminDashboardOverview',
    });
  },
  getDailyRevenue(days: number = 7) {
    return request.get<Statistical.DailyRevenueResponse[]>({
      url: '/Statistics/GetDailyRevenue',
      params: { days },
    });
  },
  getMonthlyRevenueProfit(months: number = 12) {
    return request.get<Statistical.MonthlyRevenueProfitResponse[]>({
      url: '/Statistics/GetMonthlyRevenueProfit',
      params: { months },
    });
  },
  getOrderStatusCounts() {
    return request.get<Statistical.OrderStatusCountResponse[]>({
      url: '/Statistics/GetOrderStatusCounts',
    });
  },
  getRevenueAnalysis() {
    return request.get<Statistical.AdminRevenueAnalysisResponse>({
      url: '/Statistics/GetAdminRevenueAnalysis',
    });
  },
  getProductReport() {
    return request.get<Statistical.AdminProductReportResponse>({
      url: '/Statistics/GetAdminProductReport',
    });
  },
  getWarehouseReport() {
    return request.get<Statistical.AdminWarehouseReportResponse>({
      url: '/Statistics/GetAdminWarehouseReport',
    });
  },
  getProductStockPrice(variantId: number) {
    return request.get<Statistical.ProductStockPriceResponse>({
      url: `/Statistics/GetProductStockAndPrice?variantId=${encodeURIComponent(variantId)}`,
    });
  },
  getDailyRevenueDetail(reportDay: string, days: number = 7) {
    return request.get<Statistical.DailyRevenueDetailResponse[]>({
      url: '/Statistics/GetDailyRevenueDetail',
      params: { reportDay, days },
    });
  },
  getCustomerAnalytics() {
    return request.get<Statistical.CustomerAnalyticsResponse>({
      url: '/Statistics/GetCustomerAnalytics',
    });
  },
  getCustomerServiceAnalytics() {
    return request.get<Statistical.CustomerServiceAnalyticsResponse>({
      url: '/Statistics/GetCustomerServiceAnalytics',
    });
  },
};

export interface RecentAuditLog {
  timestamp: string;
  category: string;
  action: string;
  actorId: string | null;
  actorName: string;
  targetType: string;
  targetId: number | null;
  targetName: string;
  details: string;
}

export const fetchRecentAuditLogs = (limit = 20) => {
  return request.get<RecentAuditLog[]>({
    url: '/Analytics/GetRecentAuditLogs',
    params: { limit },
  });
};

export interface WorkshopDashboardOverview {
  totalTickets: number;
  inProgressTickets: number;
  completedTickets: number;
  cancelledTickets: number;
  totalAppointments: number;
  todayAppointments: number;
  workshopRevenue: number;
  retailRevenue: number;
}

export const fetchWorkshopDashboardOverview = (from?: string, to?: string) => {
  return request.get<WorkshopDashboardOverview>({
    url: '/Statistics/GetWorkshopDashboardOverview',
    params: { from, to },
  });
};

export const fetchWarehouseOverview = (startDate?: string, endDate?: string) => {
  return request.get<Statistical.AdminWarehouseReportResponse>({
    url: '/Statistics/GetAdminWarehouseReport',
    params: { startDate, endDate },
  });
};

export const fetchOrderStatistics = (params?: Record<string, any>) => {
  return request.get<any>({
    url: '/Statistics/GetOrderStatistics',
    params,
  });
};
