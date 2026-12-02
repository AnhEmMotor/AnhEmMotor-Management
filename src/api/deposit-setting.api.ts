import request from '@/common/utils/http';

export interface DepositSettingItemDto {
  orderType: string;
  orderThreshold: number;
  depositRatio: number;
}

export interface DepositSettingHistoryResponse {
  id: string;
  orderType: string;
  orderThreshold: number;
  depositRatio: number;
  createdAt: string;
  createdBy: string;
}

export const DepositSettingApi = {
  getSettings() {
    return request.get<DepositSettingItemDto[]>({
      url: '/DepositSetting/GetSettings',
    });
  },

  getHistory() {
    return request.get<DepositSettingHistoryResponse[]>({
      url: '/DepositSetting/GetHistory',
    });
  },

  updateSettings(settings: DepositSettingItemDto[]) {
    return request.put<boolean>({
      url: '/DepositSetting/UpdateSettings',
      data: { settings },
    });
  },
};
