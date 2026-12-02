import request from '@/common/utils/http';
import type {
  ProductCategory,
  ProductCategoryList,
  ProductManagementType,
} from '@/domain/product/category.types';

export const CategoryApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<ProductCategoryList>({
      url: '/ProductCategory/GetProductCategories',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<ProductCategory>({
      url: `/ProductCategory/GetProductCategoryById?id=${encodeURIComponent(id)}`,
    });
  },

  create(data: Partial<ProductCategory>) {
    return request.post<ProductCategory>({
      url: '/ProductCategory/CreateProductCategory',
      data,
    });
  },

  update(id: number, data: Partial<ProductCategory>) {
    return request.put<ProductCategory>({
      url: `/ProductCategory/UpdateProductCategory?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: number) {
    return request.del({
      url: `/ProductCategory/DeleteProductCategory?id=${encodeURIComponent(id)}`,
    });
  },

  getStats() {
    return request.get<any>({
      url: '/ProductCategory/GetProductCategoryStats',
    });
  },

  getManagementTypes() {
    return request.get<ProductManagementType[]>({
      url: '/ProductCategory/GetProductManagementTypes',
    });
  },

  export(params: any) {
    return request.get<Blob>({
      url: '/ProductCategory/ExportProductCategories',
      params,
      responseType: 'blob',
    });
  },
};
