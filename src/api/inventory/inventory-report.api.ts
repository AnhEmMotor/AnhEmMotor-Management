import request from '@/common/utils/http';

export const InventoryReportApi = {
  getSummary(params?: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    month?: number;
    year?: number;
  }) {
    return request.get<any>({
      url: '/InventoryReport/GetInventoryReportSummary',
      params,
    });
  },

  getDetail(variantId: number, colorId?: number | null) {
    const params: any = { variantId };
    if (colorId !== undefined && colorId !== null) {
      params.colorId = colorId;
    }
    return request.get<any>({
      url: '/InventoryReport/GetInventoryReportDetail',
      params,
    });
  },

  export(params?: { searchTerm?: string; month?: number; year?: number }) {
    return request.get<Blob>({
      url: '/InventoryReport/ExportInventoryReport',
      params,
      responseType: 'blob',
    });
  },

  getLedger(params?: {
    searchQuery?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
  }) {
    return request.get<any[]>({
      url: '/InventoryLedgers/GetInventoryLedger',
      params,
    });
  },

  exportLedger(params?: {
    searchQuery?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
  }) {
    return request.get<Blob>({
      url: '/InventoryLedgers/ExportInventoryLedger',
      params,
      responseType: 'blob',
    });
  },
};
