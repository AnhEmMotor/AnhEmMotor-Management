import request from '@/common/utils/http';
import type { Technology } from '@/domain/product/technology.types';

export const TechnologyApi = {
  getList: (params?: { category_id?: number; brand_id?: number }) => {
    return request.get<Technology[]>({
      url: '/Technologies/GetAll',
      params,
    });
  },

  getCategories: () => {
    return request.get<any[]>({
      url: '/Technologies/GetCategories',
    });
  },

  create: (data: {
    name: string;
    categoryId?: number;
    brandId?: number;
    defaultTitle?: string;
    defaultDescription?: string;
    defaultImageUrl?: string;
  }) => {
    return request.post<Technology>({
      url: '/Technologies/Create',
      data,
    });
  },

  createCategory: (data: { name: string }) => {
    return request.post<any>({
      url: '/Technologies/CreateCategory',
      data,
    });
  },

  update: (
    id: number,
    data: {
      id: number;
      name: string;
      categoryId?: number;
      brandId?: number;
      defaultTitle?: string;
      defaultDescription?: string;
      defaultImageUrl?: string;
    }
  ) => {
    return request.put<Technology>({
      url: `/Technologies/Update?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete: (id: number) => {
    return request.del({
      url: `/Technologies/Delete?id=${encodeURIComponent(id)}`,
    });
  },
};
