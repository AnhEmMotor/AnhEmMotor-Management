import request from '@/common/utils/http';
import type * as Statistical from '@/types/api/statistical';

export interface WorkshopDashboardOverviewResponse {
  kpiCards?: {
    inProgressCount?: number;
    avgCompletionHours?: number;
    cumulativeRevenue?: number;
  };
  analytics?: {
    revenueComparison?: {
      workshopRevenue: number;
      retailRevenue: number;
    };
  };
  alerts?: {
    overdue: any[];
    partsShortage: any[];
  };
  technicianRows?: any[];
  warrantyRequestsCount?: number;
  complaintsCount?: number;
}

export interface WorkshopOverviewResponse {
  kpi: {
    inProgressCount: number;
    avgCompletionHours: number;
    monthlyRevenue: number;
    overdueCount: number;
  };
  revenueComparisonChart: Array<{
    month: string;
    workshopRevenue: number;
    retailRevenue: number;
  }>;
  repairOrders: Array<{
    id: number;
    orderCode: string;
    customerName: string;
    vehicleInfo: string;
    technicianName: string;
    status: string;
    startedAt: string;
    laborFee: number;
  }>;
}

export interface InvoiceOverviewResponse {
  kpi: {
    totalInvoiced: number;
    collectedCash: number;
    pendingTransit: number;
    canceledAmount: number;
  };
  trendData: Array<{
    day: string;
    offlineRev: number;
    onlineRev: number;
  }>;
  productData: Array<{
    name: string;
    value: number;
  }>;
  paymentData: Array<{
    name: string;
    value: number;
  }>;
  invoicesData: Array<{
    id: string;
    date: string;
    channel: string;
    category: string;
    paymentMethod: string;
    amount: number;
    status: string;
    details: {
      customerName: string;
      cccd: string;
      productName: string;
      vin: string;
      engineNo: string;
      shippingProvider: string;
      trackingCode: string;
      items: Array<{
        qty: number;
        name: string;
        sku: string;
      }>;
    };
  }>;
}

export interface ContractOverviewResponse {
  kpi: {
    totalSalesCount: number;
    totalSalesValue: number;
    totalSupplierCount: number;
    totalSupplierValue: number;
  };
  trendData: Array<{
    day: string;
    salesValue: number;
    supplierValue: number;
  }>;
  statusData: Array<{
    name: string;
    value: number;
  }>;
  topSuppliersData: Array<{
    name: string;
    value: number;
  }>;
  contractsData: Array<{
    id: string;
    contractNumber: string;
    type: string;
    partnerName: string;
    value: number;
    status: string;
    date: string;
  }>;
}

export const statisticsApi = {
  getWorkshopOverview(period?: string, start?: string, end?: string) {
    const params: Record<string, string> = {};
    if (period) params.period = period;
    if (start) params.start = start;
    if (end) params.end = end;
    return request.get<WorkshopOverviewResponse>({
      url: '/Statistics/GetWorkshopOverview',
      params: Object.keys(params).length ? params : undefined,
    });
  },
  getInvoiceOverview(startDate?: string, endDate?: string) {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return request.get<InvoiceOverviewResponse>({
      url: '/Statistics/GetInvoiceOverview',
      params: Object.keys(params).length ? params : undefined,
    });
  },
  getContractOverview(startDate?: string, endDate?: string) {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return request.get<ContractOverviewResponse>({
      url: '/Statistics/GetContractOverview',
      params: Object.keys(params).length ? params : undefined,
    });
  },
  getWorkshopDashboardOverview(from?: string, to?: string) {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;
    return request.get<WorkshopDashboardOverviewResponse>({
      url: '/Statistics/GetWorkshopDashboardOverview',
      params: Object.keys(params).length ? params : undefined,
    });
  },
  getFinancingOverview(period?: string, start?: string, end?: string) {
    const params: Record<string, string> = {};
    if (period) params.period = period;
    if (start) params.start = start;
    if (end) params.end = end;
    return request.get<any>({
      url: '/api/v1/Statistics/financing-overview',
      params: Object.keys(params).length ? params : undefined,
    });
  },
  getDashboardOverview(startDate?: string, endDate?: string) {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return request.get<Statistical.AdminDashboardOverviewResponse>({
      url: '/Statistics/GetAdminDashboardOverview',
      params: Object.keys(params).length ? params : undefined,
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
  getRevenueAnalysis(startDate?: string, endDate?: string) {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return request.get<Statistical.AdminRevenueAnalysisResponse>({
      url: '/Statistics/GetAdminRevenueAnalysis',
      params: Object.keys(params).length ? params : undefined,
    });
  },
  getProductReport() {
    return request.get<Statistical.AdminProductReportResponse>({
      url: '/Statistics/GetAdminProductReport',
    });
  },
  getWarehouseReport(startDate?: string, endDate?: string) {
    const params: Record<string, string> = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    return request.get<Statistical.AdminWarehouseReportResponse>({
      url: '/Statistics/GetAdminWarehouseReport',
      params: Object.keys(params).length ? params : undefined,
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

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

export interface TransactionLog {
  username: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface MonthlyRevenueProfit {
  reportMonth: Date;
  totalRevenue: number;
  totalProfit: number;
  hasZeroCostPrice: boolean;
}

export const fetchDashboardKpis = () => {
  return request.get<DashboardKpi>({
    url: '/Analytics/GetKpis',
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
