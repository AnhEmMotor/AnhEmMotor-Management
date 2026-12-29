import request from '@/common/utils/http';
import {
  EN_PurchaseRequest_Status,
  type PurchaseRequestDetailResponse,
  type PurchaseRequestList,
  type CreatePurchaseRequest,
  type UpdatePurchaseRequest,
  type ApprovedPurchaseRequestDetailResponse,
} from '@/domain/purchase-request/request.types';

export const PurchaseRequestApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<PurchaseRequestList>({
      url: '/PurchaseRequests/GetAll',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getApprovedList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<PurchaseRequestList>({
      url: '/PurchaseRequests/GetApproved',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<PurchaseRequestDetailResponse>({
      url: `/PurchaseRequests/GetById?id=${encodeURIComponent(id)}`,
    });
  },

  getApprovedById(id: number, excludePurchaseOrderId?: number) {
    return request.get<ApprovedPurchaseRequestDetailResponse>({
      url: `/PurchaseRequests/GetApprovedById?id=${encodeURIComponent(id)}`,
      params: { excludePurchaseOrderId },
    });
  },

  create(data: CreatePurchaseRequest) {
    return request.post<PurchaseRequestDetailResponse>({
      url: '/PurchaseRequests/Create',
      data,
    });
  },

  update(id: number, data: Omit<UpdatePurchaseRequest, 'id'>) {
    return request.put<PurchaseRequestDetailResponse>({
      url: `/PurchaseRequests/Update?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: number) {
    return request.del({
      url: `/PurchaseRequests/Delete?id=${encodeURIComponent(id)}`,
    });
  },

  send(id: number) {
    return request.post<void>({
      url: `/PurchaseRequests/Send?id=${encodeURIComponent(id)}`,
    });
  },

  approveReject(id: number, status: EN_PurchaseRequest_Status | number) {
    return request.patch<void>({
      url: '/PurchaseRequests/ApproveReject',
      params: { id, status },
    });
  },

  getStatuses() {
    return request.get<Record<string, string>>({
      url: '/PurchaseRequests/GetPurchaseRequestStatuses',
    });
  },

  getAuditLogs(id: number) {
    return request.get<any[]>({
      url: `/PurchaseRequests/GetPurchaseRequestAuditLogs?id=${encodeURIComponent(id)}`,
    });
  },

  deleteMany(ids: number[]) {
    return request.del({
      url: '/PurchaseRequests/DeleteManyPurchaseRequests',
      data: { ids },
    });
  },

  cloneMany(ids: number[]) {
    return request.post<number>({
      url: '/PurchaseRequests/CloneManyPurchaseRequests',
      data: { ids },
    });
  },

  restore(id: number) {
    return request.post<void>({
      url: `/PurchaseRequests/RestorePurchaseRequest?id=${encodeURIComponent(id)}`,
    });
  },

  restoreMany(ids: number[]) {
    return request.post<number>({
      url: '/PurchaseRequests/RestoreManyPurchaseRequests',
      data: { ids },
    });
  },

  getDeletedList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<PurchaseRequestList>({
      url: '/PurchaseRequests/GetDeletedPurchaseRequests',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  exportExcel(params: any) {
    return request.get<Blob>({
      url: '/PurchaseRequests/ExportPurchaseRequests',
      params,
      responseType: 'blob',
    });
  },

  importExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<Blob>({
      url: '/PurchaseRequests/ImportPurchaseRequests',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob',
    });
  },

  downloadImportTemplate() {
    return request.get<Blob>({
      url: '/PurchaseRequests/GetImportTemplate',
      responseType: 'blob',
    });
  },
};
