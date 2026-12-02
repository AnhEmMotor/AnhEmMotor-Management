import request from '@/common/utils/http';

export const NewsApi = {
  getList(params: any) {
    const { current, size, Filters, Sorts, ...rest } = params;
    return request.get<any>({
      url: '/News/GetList',
      params: {
        Page: current,
        PageSize: size,
        Filters,
        Sorts,
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<any>({
      url: `/News/GetById?id=${encodeURIComponent(id)}`,
    });
  },

  getCategories(params?: any) {
    return request.get<any>({
      url: '/News/GetCategoryList',
      params,
    });
  },

  create(data: any) {
    return request.post<any>({
      url: '/News/Create',
      data,
    });
  },

  update(id: number, data: any) {
    return request.put<any>({
      url: `/News/Update?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: number) {
    return request.del({
      url: `/News/Delete?id=${encodeURIComponent(id)}`,
    });
  },

  updateStatus(id: number, data: any) {
    return request.patch<any>({
      url: `/News/UpdateStatus?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  getProductsForSelection(params: any) {
    const { current, size, ...rest } = params;
    return request.get<any>({
      url: '/News/GetProductsForSelection',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  uploadCoverImage(data: FormData) {
    return request.post<any>({
      url: '/News/UploadCoverImage',
      data,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};
