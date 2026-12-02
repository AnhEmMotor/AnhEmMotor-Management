import request from '@/common/utils/http';
import type {
  VoucherItem,
  VoucherValidateResponse,
  OrderVoucherApplyResult,
  OrderVoucherRemoveResult,
} from '@/domain/voucher/voucher.types';

export const VoucherApi = {
  getList(params?: any) {
    return request.get<{ items: VoucherItem[]; totalCount: number }>({
      url: '/Voucher/GetVouchers',
      params,
    });
  },
  getById(id: number) {
    return request.get<VoucherItem>({
      url: `/Voucher/GetVoucherById?id=${encodeURIComponent(id)}`,
    });
  },
  getByCode(code: string) {
    return request.get<VoucherItem>({
      url: `/Voucher/GetVoucherByCode?code=${encodeURIComponent(code)}`,
    });
  },
  validate(voucherId: number, outputId?: number, orderTotal?: number) {
    return request.post<VoucherValidateResponse>({
      url: '/Voucher/ValidateVoucher',
      data: { voucherId, outputId, orderTotal },
    });
  },
  apply(voucherId: number, outputId: number) {
    return request.post<OrderVoucherApplyResult>({
      url: '/Voucher/ApplyVoucher',
      data: { voucherId, outputId },
    });
  },
  remove(orderVoucherId: number) {
    return request.del<OrderVoucherRemoveResult>({
      url: `/Voucher/RemoveVoucher?orderVoucherId=${encodeURIComponent(orderVoucherId)}`,
    });
  },
};
