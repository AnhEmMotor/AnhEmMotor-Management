import type { AppRouteRecord } from '@/types/router';
import { Permissions } from '@/domain/constants/permissions';
import { orderManualRoutes } from '@/router/modules/order-manual';

export const orderMenu: AppRouteRecord[] = [
  {
    path: '/Order',
    name: 'Order',
    component: '/index/index',
    meta: {
      title: 'Order',
      icon: 'ri:file-list-3-line',
      roles: ['Admin', 'SuperAdmin'],
      permissions: ['Permissions.Order'],
    },
    redirect: '/Order/management/draft',
    children: [
      {
        path: 'intro',
        name: 'OrderIntro',
        component: '/Order/view/intro/index',
        meta: {
          title: 'Giới thiệu',
          icon: 'ri:image-line',
          isHide: true,
        },
      },
      {
        path: 'management',
        name: 'OrderManagement',
        meta: {
          title: 'Quản lý đơn hàng',
          icon: 'ri:file-list-3-line',
        },
        redirect: '/Order/management/draft',
        children: [
          {
            path: 'draft',
            name: 'OrderDraft',
            component: '/sales/draft/index',
            meta: {
              title: 'Phiếu tạm',
              icon: 'ri:draft-line',
              keepAlive: true,
              permissions: [Permissions.Order.DraftOrderManagement.View],
            },
          },
          {
            path: 'order',
            name: 'OrderSalesInvoice',
            component: '/sales/order/index',
            meta: {
              title: 'Phiếu bán hàng',
              icon: 'ri:receipt-line',
              keepAlive: true,
              permissions: [Permissions.Order.SalesInvoiceManagement.View],
            },
          },
          {
            path: 'deposit-settings',
            name: 'OrderDepositSettings',
            component: '/sales-settings/deposit/index',
            meta: {
              title: 'Cài đặt đặt cọc',
              icon: 'ri:secure-payment-line',
              keepAlive: true,
            },
          },
          {
            path: 'invoice',
            name: 'OrderProductInvoice',
            component: '/Order/view/product/invoice/index',
            meta: {
              title: 'Hóa đơn bán xe',
              icon: 'ri:bill-line',
              keepAlive: true,
              roles: ['Admin', 'SuperAdmin'],
            },
          },
          {
            path: 'returns/detail/:id?',
            name: 'ReturnDetail',
            component: '/Order/view/logistics/returns/detail',
            meta: {
              title: 'Chi tiết đơn hoàn',
              icon: 'ri:file-search-line',
              isHide: true,
            },
          },
          {
            path: 'returns',
            name: 'OrderReturnManagement',
            component: '/sales-settings/returns/index',
            meta: {
              title: 'Quản lý trả hàng',
              icon: 'ri:arrow-go-back-line',
              keepAlive: true,
            },
          },
          {
            path: 'contract',
            name: 'OrderContract',
            component: '/Order/view/order/contract/index',
            meta: {
              title: 'Hợp đồng mua xe',
              icon: 'ri:file-paper-2-line',
              keepAlive: true,
              permissions: [Permissions.Order.ContractManagement.View],
            },
          },
          {
            path: 'contract/preview/:id?',
            name: 'OrderSalesContractPreview',
            component: '/Order/view/order/contract/contract-preview',
            meta: {
              title: 'Chi tiết Hợp đồng',
              icon: 'ri:file-search-line',
              isHide: true,
            },
          },
        ],
      },
      {
        path: 'product',
        name: 'OrderProduct',
        meta: {
          title: 'Quản lý sản phẩm',
          icon: 'ri:shopping-bag-3-line',
          roles: ['Admin', 'SuperAdmin'],
        },
        redirect: '/Order/product/list',
        children: [
          {
            path: 'list',
            name: 'OrderProductList',
            component: '/Order/view/product/list/index',
            meta: {
              title: 'Danh sách sản phẩm',
              icon: 'ri:list-unordered',
              keepAlive: true,
              permissions: [Permissions.Order.ProductManagement.View],
            },
          },
          {
            path: 'category',
            name: 'OrderProductCategory',
            component: '/Order/view/product/type/index',
            meta: {
              title: 'Quản lý danh mục',
              icon: 'ri:folders-line',
              keepAlive: true,
              permissions: [Permissions.Order.ProductManagement.View],
            },
          },
        ],
      },
      {
        path: 'logistics',
        name: 'OrderLogistics',
        meta: {
          title: 'Quản lý vận chuyển',
          icon: 'ri:truck-line',
          roles: ['Admin', 'SuperAdmin'],
        },
        redirect: '/Order/logistics/dashboard',
        children: [
          {
            path: 'dashboard',
            name: 'OrderLogisticsDashboard',
            component: '/Order/view/logistics/dashboard/index',
            meta: {
              title: 'Dashboard',
              icon: 'ri:dashboard-line',
              keepAlive: true,
            },
          },
          {
            path: 'tracking',
            name: 'OrderLogisticsTracking',
            component: '/Order/view/logistics/tracking/index',
            meta: {
              title: 'Theo dõi vận chuyển',
              icon: 'ri:map-pin-time-line',
              keepAlive: true,
            },
          },
        ],
      },
      {
        path: 'statistics',
        name: 'OrderStatistics',
        component: '/Order/view/order/statistics/index',
        meta: {
          title: 'Thống kê đơn hàng',
          icon: 'ri:bar-chart-line',
          keepAlive: true,
          permissions: [Permissions.Order.OrderManagement.View],
        },
      },
      ...orderManualRoutes,
    ],
  },
];

export default orderMenu;
