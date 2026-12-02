import request from '@/common/utils/http';
import type { PagedResult } from '@/types/api/paged';
import type {
  WarrantyTerm,
  WarrantyTermList,
  WarrantyTermStatisticsResponse,
  WarrantyTermStatus,
} from '@/domain/warranty/warranty-category.types';

export const WarrantyTermApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<PagedResult<WarrantyTerm>>({
      url: '/WarrantyTerms/GetList',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },
  getById(id: number) {
    return request.get<WarrantyTerm>({
      url: `/WarrantyTerms/GetDetail?id=${encodeURIComponent(id)}`,
    });
  },
  getStatistics() {
    return request.get<WarrantyTermStatisticsResponse>({
      url: '/WarrantyTerms/GetStatistics',
    });
  },
  create(data: Partial<WarrantyTerm>) {
    return request.post<number>({
      url: '/WarrantyTerms/Create',
      data,
    });
  },
  update(id: number, data: Partial<WarrantyTerm>) {
    return request.put<boolean>({
      url: `/WarrantyTerms/Update?id=${encodeURIComponent(id)}`,
      data,
    });
  },
  delete(id: number) {
    return request.del({
      url: `/WarrantyTerms/Delete?id=${encodeURIComponent(id)}`,
    });
  },
  async getBrandsForSelect(): Promise<{ id: number; name: string }[]> {
    return [];
  },
};
