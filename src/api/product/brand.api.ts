import request from '@/common/utils/http';
import type { Brand, BrandList, ImportBrandResult } from '@/domain/product/brand.types';

export const BrandApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<BrandList>({
      url: '/Brand/GetListByFullParam',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<Brand>({
      url: `/Brand/GetById?id=${encodeURIComponent(id)}`,
    });
  },

  create(data: Partial<Brand>) {
    return request.post<Brand>({
      url: '/Brand/Create',
      params: data,
      paramsAsQuery: true,
    });
  },

  update(id: number, data: Partial<Brand>) {
    return request.put<Brand>({
      url: '/Brand/Update',
      params: { ...data, id },
      paramsAsQuery: true,
    });
  },

  delete(id: number) {
    return request.del({
      url: `/Brand/Delete?id=${encodeURIComponent(id)}`,
    });
  },

  getStatistics() {
    return request
      .get<any>({
        url: '/api/v1/Brand/statistics',
        showErrorMessage: false,
      })
      .catch(() => ({}));
  },

  export(params: any) {
    return request.get<Blob>({
      url: '/api/v1/Brand/export',
      params,
      responseType: 'blob',
    });
  },

  importExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<ImportBrandResult>({
      url: '/api/v1/Brand/import',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  getImportTemplate() {
    return request.get<Blob>({
      url: '/api/v1/Brand/import-template',
      responseType: 'blob',
    });
  },

  cloneMany(ids: number[]) {
    return request.post({
      url: '/api/v1/Brand/clone-many',
      data: { ids },
    });
  },

  deleteMany(ids: number[]) {
    return request.del({
      url: '/api/v1/Brand/delete-many',
      data: { ids },
    });
  },

  restoreMany(ids: number[]) {
    return request.post({
      url: '/api/v1/Brand/restore-many',
      data: { ids },
    });
  },

  getDeletedList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<BrandList>({
      url: '/api/v1/Brand/deleted',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },
};
