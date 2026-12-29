import request from '@/common/utils/http';
import type {
  CreateSalesOrderByManager,
  SalesOrder,
  SalesOrderList,
  UpdateSalesOrderForManager,
  VehicleAssignmentRequirement,
} from '@/domain/order/order.types';

const ORDER_STATUS_MAP: Record<string, number> = {
  pending: 0,
  waiting_deposit: 1,
  deposit_paid: 2,
  waiting_installment: 3,
  installment_approved: 4,
  confirmed_cod: 5,
  paid_processing: 6,
  waiting_pickup: 7,
  delivering: 8,
  completed: 9,
  cancelled: 10,
  refunding: 11,
  refunded: 12,
};

function toOrderStatusNumber(status: number | string | undefined): number {
  if (typeof status === 'number') return status;
  return ORDER_STATUS_MAP[(status ?? '').toLowerCase()] ?? 0;
}

function getPagedList(url: string, params: any) {
  const { current, size, ...rest } = params;
  return request.get<SalesOrderList>({
    url,
    params: {
      Page: current,
      PageSize: size,
      ...rest,
    },
  });
}

export const SalesOrderApi = {
  getConfirmedList(params: any) {
    return getPagedList('/SalesOrders/GetConfirmedOutputs', params);
  },

  getUnconfirmedList(params: any) {
    return getPagedList('/SalesOrders/GetUnconfirmedOutputs', params);
  },

  getById(id: number) {
    return request.get<SalesOrder>({
      url: `/SalesOrders/GetOutputById?id=${encodeURIComponent(id)}`,
    });
  },

  getReturnableById(id: number) {
    return request.get<SalesOrder>({
      url: `/SalesOrders/GetReturnableOutputById?id=${encodeURIComponent(id)}`,
    });
  },

  getStatuses() {
    return request.get<Record<string, string>>({
      url: '/SalesOrders/GetOutputStatuses',
    });
  },

  getStatusMap() {
    return request.get<Array<{ id: string; name: string }>>({
      url: '/SalesOrders/GetStatusMap',
    });
  },

  getTransitionMap() {
    return request.get<Record<string, string[]>>({
      url: '/SalesOrders/GetTransitionMap',
    });
  },

  getLockedStatuses() {
    return request.get({
      url: '/SalesOrders/GetLockedStatuses',
    });
  },

  getVehicleAssignmentStatuses() {
    return request.get<string[]>({
      url: '/SalesOrders/GetVehicleAssignmentStatuses',
    });
  },

  getVehicleAssignmentRequirements(id: number, targetStatusId: string) {
    return request.get<VehicleAssignmentRequirement>({
      url: `/SalesOrders/GetVehicleAssignmentRequirements?id=${encodeURIComponent(id)}`,
      params: { targetStatusId },
    });
  },

  createByManager(data: CreateSalesOrderByManager) {
    return request.post<SalesOrder>({
      url: '/SalesOrders/CreateOutputForAdmin',
      data,
    });
  },

  updateForManager(id: number, data: UpdateSalesOrderForManager) {
    return request.put<SalesOrder>({
      url: `/SalesOrders/UpdateOutputForManager?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  updateStatus(id: number, statusId: number | string, selectedVehicleIds?: number[]) {
    const status = toOrderStatusNumber(statusId);
    return request.patch<SalesOrder>({
      url: '/SalesOrders/UpdateOutputStatus',
      params: { id, status },
      data: { selectedVehicleIds },
    });
  },

  updateManyOutputStatus(data: { ids: number[]; statusId?: string; status?: number }) {
    const status = data.status ?? toOrderStatusNumber(data.statusId);
    return request.patch<any>({
      url: '/SalesOrders/UpdateManyOutputStatus',
      params: { status },
      data: { ids: data.ids },
    });
  },

  delete(id: number) {
    return request.del({
      url: `/SalesOrders/DeleteOutput?id=${encodeURIComponent(id)}`,
    });
  },

  getPaymentLink(id: number) {
    return request.get<{ url: string }>({
      url: `/Payment/GetPaymentLink?orderId=${encodeURIComponent(id)}`,
    });
  },

  getProvinces() {
    return request.get<{ provinceId: number; provinceName: string }[]>({
      url: '/SalesOrders/GetProvinces',
      showErrorMessage: false,
    });
  },

  getWards(provinceId: number) {
    return request.get<{ wardCode: string; wardName: string }[]>({
      url: `/SalesOrders/GetWards?provinceId=${encodeURIComponent(provinceId)}`,
      showErrorMessage: false,
    });
  },
};
