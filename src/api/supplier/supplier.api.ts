import request from '@/common/utils/http';
import type {
  Supplier,
  SupplierList,
  PartnerType,
  SupplierStatistics,
} from '@/domain/supplier/supplier.types';

export const SupplierApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<SupplierList>({
      url: '/Supplier/GetSuppliers',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<Supplier>({
      url: `/Supplier/GetSupplierById?id=${encodeURIComponent(id)}`,
    });
  },

  create(data: Partial<Supplier>) {
    return request.post<Supplier>({
      url: '/Supplier/CreateSupplier',
      data,
    });
  },

  update(id: number, data: Partial<Supplier>) {
    return request.put<Supplier>({
      url: `/Supplier/UpdateSupplier?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: number) {
    return request.del({
      url: `/Supplier/DeleteSupplier?id=${encodeURIComponent(id)}`,
    });
  },

  restore(id: number) {
    return request.post<Supplier>({
      url: `/Supplier/RestoreSupplier?id=${encodeURIComponent(id)}`,
    });
  },

  deleteMany(ids: number[]) {
    return request.del({
      url: '/Supplier/DeleteSuppliers',
      data: { ids },
    });
  },

  cloneMany(ids: number[]) {
    return request.post({
      url: '/Supplier/CloneManySuppliers',
      data: { ids },
    });
  },

  restoreMany(ids: number[]) {
    return request.post({
      url: '/Supplier/RestoreSuppliers',
      data: { ids },
    });
  },

  updateStatus(id: number, status: boolean) {
    return request.patch<Supplier>({
      url: `/Supplier/UpdateSupplierStatus?id=${encodeURIComponent(id)}`,
      data: { status },
    });
  },

  updateStatusMany(items: Array<{ id: number; status: boolean }>) {
    return request.patch({
      url: '/Supplier/UpdateManySupplierStatus',
      data: { items },
    });
  },

  getPartnerTypes() {
    return request.get<PartnerType[]>({
      url: '/Supplier/GetPartnerTypes',
    });
  },

  getPurchaseHistory(supplierId: number, params: any) {
    const { current, size, ...rest } = params;
    return request.get({
      url: `/Supplier/GetSupplierPurchaseHistory?id=${encodeURIComponent(supplierId)}`,
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getStatistics() {
    return request.get<SupplierStatistics>({
      url: '/Supplier/GetSupplierStatistics',
    });
  },

  exportExcel(params: any) {
    return request.get<Blob>({
      url: '/Supplier/ExportSuppliers',
      params,
      responseType: 'blob',
    });
  },

  importExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<any>({
      url: '/Supplier/ImportSuppliers',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  getImportTemplate() {
    return request.get<Blob>({
      url: '/Supplier/GetImportTemplate',
      responseType: 'blob',
    });
  },

  getDeletedList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<SupplierList>({
      url: '/Supplier/GetDeletedSuppliers',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },
};
