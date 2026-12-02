import request from '@/common/utils/http';

export interface Vehicle {
  id: number;
  fullName: string;
  phoneNumber: string;
  vinNumber: string;
  engineNumber: string;
  licensePlate: string;
  purchaseDate: string;
  leadId: number;
  productId?: number;
  productVariantId?: number;
  variantName?: string;
  productVariantColorId?: number;
  colorName?: string;
  brandName?: string;
  productName?: string;
  categoryName?: string;
  imageUrl?: string;
  warrantyPeriod?: string;
  isActive: boolean;
  currentOdo?: number;
}

export interface VehiclePortfolioResponse {
  vehicle: Vehicle;
  history: any[];
  totalHistoryCount: number;
}

export interface VehicleList {
  items: Vehicle[];
  totalCount: number;
}

export const VehicleApi = {
  getList(params: any) {
    const { current, size, ...rest } = params;
    return request.get<VehicleList>({
      url: '/Vehicle/GetList',
      params: {
        Page: current,
        PageSize: size,
        ...rest,
      },
    });
  },

  getById(id: number) {
    return request.get<Vehicle>({
      url: `/Vehicle/GetById?id=${encodeURIComponent(id)}`,
    });
  },

  create(data: any) {
    return request.post<Vehicle>({
      url: '/Vehicle/Create',
      data,
    });
  },

  updateLicensePlate(id: number, licensePlate: string) {
    return request.patch<boolean>({
      url: `/Vehicle/UpdateLicensePlate?id=${encodeURIComponent(id)}`,
      data: { licensePlate },
    });
  },

  getPortfolio(params: { query: string; queryType: string; page: number; pageSize: number }) {
    return request.get<VehiclePortfolioResponse>({
      url: '/Vehicle/GetPortfolio',
      params,
    });
  },
};
