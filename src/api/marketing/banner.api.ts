import request from '@/common/utils/http';
import type { Banner, BannerList } from '@/domain/marketing/banner.types';

export const BannerApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<BannerList>({
      url: '/Banner/GetListByFullParam',
      params: {
        Page: current || 1,
        PageSize: size || 10,
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<Banner>({
      url: `/Banner/GetById?id=${encodeURIComponent(id)}`,
    });
  },

  create(data: Partial<Banner>) {
    return request.post<number>({
      url: '/Banner/Create',
      params: data,
      paramsAsQuery: true,
    });
  },

  update(id: number, data: Partial<Banner>) {
    return request.put<void>({
      url: '/Banner/Update',
      params: { ...data, id },
      paramsAsQuery: true,
    });
  },

  delete(id: number) {
    return request.del<void>({
      url: `/Banner/Delete?id=${encodeURIComponent(id)}`,
    });
  },

  getPlacements() {
    return request.get<any>({
      url: '/api/v1/banners/placements',
    });
  },
};
