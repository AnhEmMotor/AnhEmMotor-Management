import request from '@/common/utils/http';

export const getVouchers = (params: any) => request.get({ url: '/Voucher/GetVouchers', params });
export const getVoucherById = (id: number) =>
  request.get({ url: `/Voucher/GetVoucherById?id=${encodeURIComponent(id)}` });
export const createVoucher = (data: any) => request.post({ url: '/Voucher/CreateVoucher', data });
export const updateVoucher = (id: number, data: any) =>
  request.put({ url: `/Voucher/UpdateVoucher?id=${encodeURIComponent(id)}`, data });
export const deleteVoucher = (id: number) =>
  request.del({ url: `/Voucher/DeleteVoucher?id=${encodeURIComponent(id)}` });
