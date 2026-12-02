import request from '@/common/utils/http';

export interface LogisticsDashboardResponse {
  totalShipments: number;
  inTransit: number;
  delivered: number;
  pending: number;
  carriers: Array<{ id: number; name: string; code: string }>;
}

export const logisticsDashboardApi = {
  getOverview() {
    return request.get<LogisticsDashboardResponse>({
      url: '/Logistics/GetDashboard',
    });
  },
  getCarriers() {
    return request.get<Array<{ id: number; name: string; code: string }>>({
      url: '/Logistics/GetCarriers',
    });
  },
  updateCarrier(id: number, data: { name?: string; code?: string }) {
    return request.put({
      url: `/Logistics/UpdateCarrierPartner?id=${encodeURIComponent(id)}`,
      data,
    });
  },
  testCarrierConnection(id: number) {
    return request.post({
      url: `/Logistics/TestCarrierConnection?id=${encodeURIComponent(id)}`,
    });
  },
};
