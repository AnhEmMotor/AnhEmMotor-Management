import request from '@/common/utils/http';
import type {
  Product,
  ProductList,
  ProductVariantLiteForInputList,
} from '@/domain/product/product.types';

export const ProductApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<ProductList>({
      url: '/Product/GetProductsForManager',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  exportProducts(params: any) {
    return request.get({
      url: '/Product/ExportProducts',
      params,
      responseType: 'blob' as const,
    });
  },

  getById(id: number) {
    return request.get<Product>({
      url: `/ProductVariant/GetVariantByIdForManager?id=${encodeURIComponent(id)}`,
    });
  },

  create(data: Partial<Product>) {
    return request.post<Product>({
      url: '/Product/CreateProduct',
      data,
    });
  },

  update(id: number, data: Partial<Product>) {
    return request.put<Product>({
      url: `/Product/UpdateProduct?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: number) {
    return request.del({
      url: `/Product/DeleteProduct?id=${encodeURIComponent(id)}`,
    });
  },

  getVariantsForInput(params: any) {
    const { current, size, ...rest } = params;
    return request.get<ProductVariantLiteForInputList>({
      url: '/ProductVariant/GetActiveVariantLiteProductsForInventoryReceipt',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getVariantsForOutput(params: any) {
    const { current, size, ...rest } = params;
    return request.get<ProductVariantLiteForInputList>({
      url: '/ProductVariant/GetActiveVariantLiteProductsForOutput',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getPredefinedOptions() {
    return request.get<Record<string, string>>({
      url: '/Option/GetPredefinedOptions',
    });
  },
};
