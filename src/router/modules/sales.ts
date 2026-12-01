import type { AppRouteRecord } from '@/types/router';
import { Permissions } from '@/domain/constants/permissions';

export const salesRoutes: AppRouteRecord = {
  name: 'SalesManagement',
  path: '/sales',
  component: '/index/index',
  meta: {
    title: 'Quản lý đơn hàng',
    icon: 'ri:bill-line',
    roles: ['Admin', 'SuperAdmin'],
  },
  children: [
    {
      path: 'statistics',
      name: 'SalesStatistics',
      component: '/Admin/view/sales/statistics/index',
      meta: {
        title: 'Thống kê đơn hàng',
        icon: 'ri:bar-chart-line',
        keepAlive: true,
      },
    },
    {
      path: 'returns',
      name: 'SalesReturns',
      component: '/sales-settings/returns/index',
      meta: {
        title: 'Quản lý trả hàng',
        icon: 'ri:arrow-go-back-line',
        keepAlive: true,
      },
    },
    {
      path: 'invoices',
      name: 'SalesInvoices',
      component: '/Admin/view/sales/invoices/index',
      meta: {
        title: 'Hóa đơn bán hàng',
        icon: 'ri:receipt-line',
        keepAlive: true,
      },
    },
    {
      path: 'invoices/:id/edit',
      name: 'SalesInvoiceEdit',
      component: '/Admin/view/sales/invoices/edit',
      meta: {
        title: 'Chỉnh sửa hóa đơn',
        icon: 'ri:edit-box-line',
        isHide: true,
        activePath: '/sales/invoices',
      },
    },
    {
      path: 'sales-report',
      name: 'SalesAnalyticsReport',
      component: '/Admin/view/sales/sales-report/index',
      meta: {
        title: 'Báo cáo bán hàng',
        icon: 'ri:money-cny-circle-line',
        keepAlive: true,
        permission: Permissions.StatisticalView,
      },
    },
  ],
};
