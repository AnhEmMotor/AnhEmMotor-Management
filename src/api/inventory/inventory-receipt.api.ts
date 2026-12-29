import request from '@/common/utils/http';
import {
  EN_InventoryReceipt_Status,
  type InventoryReceipt,
  type InventoryReceiptList,
  type CreateInventoryReceipt,
  type UpdateInventoryReceipt,
} from '@/domain/inventory/receipt.types';

export const InventoryReceiptApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<InventoryReceiptList>({
      url: '/InventoryReceipts/GetInventoryReceipts',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getListPurchaseOrderApproved(params: any) {
    const { current, size, ...rest } = params;
    return request.get<any>({
      url: '/api/v1/purchase-orders',
      params: {
        Page: current,
        PageSize: size,
        Filters: 'Status==Approved',
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<InventoryReceipt>({
      url: `/InventoryReceipts/GetInventoryReceiptById?id=${encodeURIComponent(id)}`,
    });
  },

  getStatuses() {
    return request.get<Record<string, string>>({
      url: '/InventoryReceipts/GetInventoryReceiptStatuses',
    });
  },

  getStats() {
    return request.get<{
      totalVehicles: number;
      processingReceipts: number;
      totalValue: number;
    }>({
      url: '/InventoryReceipts/GetInventoryReceiptStats',
    });
  },

  create(data: CreateInventoryReceipt) {
    return request.post<InventoryReceipt>({
      url: '/InventoryReceipts/CreateInventoryReceipt',
      data,
    });
  },

  update(id: number, data: UpdateInventoryReceipt) {
    return request.put<InventoryReceipt>({
      url: `/InventoryReceipts/UpdateInventoryReceipt?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: number) {
    return request.del({
      url: `/InventoryReceipts/DeleteInventoryReceipt?id=${encodeURIComponent(id)}`,
    });
  },

  send(id: number) {
    return request.post<InventoryReceipt>({
      url: `/InventoryReceipts/SendInventoryReceipt?id=${encodeURIComponent(id)}`,
    });
  },

  updateStatus(id: number, status: EN_InventoryReceipt_Status | number) {
    return request.patch<InventoryReceipt>({
      url: '/InventoryReceipts/UpdateInventoryReceiptStatus',
      params: { id, status },
    });
  },

  updateNotes(id: number, notes: string | null) {
    return request.patch<InventoryReceipt>({
      url: `/InventoryReceipts/UpdateInventoryReceiptNotes?id=${encodeURIComponent(id)}`,
      data: { notes },
    });
  },

  importExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<any>({
      url: '/InventoryReceipts/ImportInventoryReceipts',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  exportExcel(params?: any) {
    return request.get<Blob>({
      url: '/InventoryReceipts/ExportInventoryReceipts',
      params,
      responseType: 'blob',
    });
  },

  downloadImportTemplate(purchaseRequestId: number) {
    return request.get<Blob>({
      url: '/InventoryReceipts/GetImportTemplate',
      params: { purchaseRequestId },
      responseType: 'blob',
    });
  },

  deleteMany(ids: number[]) {
    return request.del({
      url: '/InventoryReceipts/DeleteManyInventoryReceipts',
      data: { ids },
    });
  },

  getDeletedList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<InventoryReceiptList>({
      url: '/InventoryReceipts/GetDeletedInventoryReceipts',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  restoreMany(ids: number[]) {
    return request.post({
      url: '/InventoryReceipts/RestoreManyInventoryReceipts',
      data: { ids },
    });
  },
};
