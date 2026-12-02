import api from '@/common/utils/http';
import type {
  DashboardSummary,
  PnlReport,
  StaffPerformance,
  Expense,
  TransactionLog,
} from './analytics.types';

export const AnalyticsService = {
  async getDashboardSummary(start?: string, end?: string): Promise<DashboardSummary> {
    return api.get<DashboardSummary>({
      url: '/Analytics/GetSummary',
      params: { start, end },
    });
  },

  async getRecentTransactions(): Promise<TransactionLog[]> {
    return api.get<TransactionLog[]>({
      url: '/Analytics/GetRecentTransactions',
    });
  },

  async getPnlReport(month: number, year: number): Promise<PnlReport> {
    return api.get<PnlReport>({
      url: '/Analytics/GetPnl',
      params: { month, year },
    });
  },

  async getStaffPerformance(start?: string, end?: string): Promise<StaffPerformance[]> {
    return api.get<StaffPerformance[]>({
      url: '/Analytics/GetStaff',
      params: { start, end },
    });
  },

  async getExpenses(params?: {
    page?: number;
    pageSize?: number;
    filters?: string;
    sorts?: string;
  }): Promise<{ items: Expense[]; totalCount: number }> {
    return api.get<{ items: Expense[]; totalCount: number }>({
      url: '/Expense/GetAll',
      params,
    });
  },

  async createExpense(expense: Partial<Expense>): Promise<Expense> {
    return api.post<Expense>({
      url: '/Expense/Create',
      data: expense,
    });
  },

  async updateExpense(id: number, expense: Partial<Expense>): Promise<Expense> {
    return api.put<Expense>({
      url: `/Expense/Update?id=${encodeURIComponent(id)}`,
      data: expense,
    });
  },

  async deleteExpense(id: number): Promise<void> {
    return api.del({
      url: `/Expense/Delete?id=${encodeURIComponent(id)}`,
    });
  },
};
