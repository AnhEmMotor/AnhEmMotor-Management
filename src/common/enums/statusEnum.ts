export type StatusTagType = 'success' | 'warning' | 'danger' | 'info' | 'primary';

export interface StatusMeta {
  label: string;
  type: StatusTagType;
}

export type StatusMetaMap = Record<number, StatusMeta>;

export function getStatusMeta(
  map: StatusMetaMap,
  status: number | string | null | undefined,
  fallback: StatusMeta = { label: 'Không xác định', type: 'info' }
): StatusMeta {
  if (status === null || status === undefined || status === '') return fallback;
  const numericStatus = typeof status === 'number' ? status : Number(status);
  if (!Number.isNaN(numericStatus) && map[numericStatus]) {
    return map[numericStatus];
  }
  return fallback;
}

export function getStatusText(
  map: StatusMetaMap,
  status: number | string | null | undefined,
  fallback = 'Không xác định'
): string {
  return getStatusMeta(map, status, { label: fallback, type: 'info' }).label;
}

export function getStatusTagType(
  map: StatusMetaMap,
  status: number | string | null | undefined,
  fallback: StatusTagType = 'info'
): StatusTagType {
  return getStatusMeta(map, status, { label: '', type: fallback }).type;
}

export function toStatusOptions(map: StatusMetaMap, includeDeleted = false) {
  return Object.entries(map)
    .map(([key, meta]) => ({ value: Number(key), label: meta.label }))
    .filter((item) => includeDeleted || item.value !== -1);
}

export const SUPPLIER_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Ngừng hoạt động', type: 'info' },
  [1]: { label: 'Đang hoạt động', type: 'success' },
};

export const PRODUCT_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Ngừng kinh doanh', type: 'info' },
  [1]: { label: 'Đang bán', type: 'success' },
};

export const INVENTORY_RECEIPT_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Nháp', type: 'info' },
  [1]: { label: 'Đã gửi duyệt', type: 'warning' },
  [2]: { label: 'Đã duyệt', type: 'success' },
  [3]: { label: 'Từ chối', type: 'danger' },
};

export const PURCHASE_REQUEST_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Nháp', type: 'info' },
  [1]: { label: 'Đã gửi duyệt', type: 'warning' },
  [2]: { label: 'Đã duyệt', type: 'success' },
  [3]: { label: 'Từ chối', type: 'danger' },
};

export const ORDER_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Chờ xác nhận', type: 'warning' },
  [1]: { label: 'Chờ đặt cọc', type: 'warning' },
  [2]: { label: 'Đã đặt cọc', type: 'primary' },
  [3]: { label: 'Chờ duyệt trả góp', type: 'warning' },
  [4]: { label: 'Đã duyệt trả góp', type: 'primary' },
  [5]: { label: 'Đã xác nhận (COD)', type: 'primary' },
  [6]: { label: 'Đang xử lý', type: 'primary' },
  [7]: { label: 'Chờ lấy hàng', type: 'warning' },
  [8]: { label: 'Đang giao hàng', type: 'primary' },
  [9]: { label: 'Đã hoàn thành', type: 'success' },
  [10]: { label: 'Đã hủy', type: 'danger' },
  [11]: { label: 'Đang hoàn tiền', type: 'warning' },
  [12]: { label: 'Đã hoàn tiền', type: 'info' },
};

export const INVOICE_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Chờ xử lý', type: 'warning' },
  [1]: { label: 'Hoàn thành', type: 'success' },
  [2]: { label: 'Đã hủy', type: 'info' },
  [3]: { label: 'Từ chối', type: 'danger' },
};

export const PARCEL_DELIVERY_STATUS_META: StatusMetaMap = {
  [0]: { label: 'Đang giao hàng', type: 'primary' },
  [1]: { label: 'Hoàn thành', type: 'success' },
  [2]: { label: 'Đã hoàn trả', type: 'danger' },
};

export const RETURN_ORDER_STATUS_META: StatusMetaMap = {
  [0]: { label: 'Chờ xử lý', type: 'warning' },
  [1]: { label: 'Hoàn thành', type: 'success' },
  [2]: { label: 'Từ chối', type: 'danger' },
};

export const NEWS_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Bản nháp', type: 'info' },
  [1]: { label: 'Đã xuất bản', type: 'success' },
};

export const SALES_CONTRACT_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Bản nháp', type: 'info' },
  [1]: { label: 'Chờ duyệt', type: 'warning' },
  [2]: { label: 'Đã duyệt', type: 'primary' },
  [3]: { label: 'Đã ký', type: 'success' },
  [4]: { label: 'Đã hoàn thành', type: 'success' },
  [5]: { label: 'Từ chối', type: 'danger' },
};

export const SUPPLIER_CONTRACT_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Bản nháp', type: 'info' },
  [1]: { label: 'Chờ duyệt', type: 'warning' },
  [2]: { label: 'Đang hiệu lực', type: 'success' },
  [3]: { label: 'Hết hạn', type: 'warning' },
  [4]: { label: 'Đã chấm dứt', type: 'danger' },
  [5]: { label: 'Hoàn thành', type: 'success' },
};

export const USER_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Đã khóa', type: 'danger' },
  [1]: { label: 'Đang hoạt động', type: 'success' },
};

export const CONTACT_STATUS_META: StatusMetaMap = {
  [-1]: { label: 'Đã xóa', type: 'danger' },
  [0]: { label: 'Mới', type: 'primary' },
  [1]: { label: 'Đã phân công', type: 'warning' },
  [2]: { label: 'Đang xử lý', type: 'primary' },
  [3]: { label: 'Đã đóng', type: 'info' },
  [4]: { label: 'Phỏng vấn', type: 'warning' },
  [5]: { label: 'Đề nghị nhận việc', type: 'success' },
  [6]: { label: 'Từ chối', type: 'danger' },
  [7]: { label: 'Chờ xử lý', type: 'warning' },
  [8]: { label: 'Đã đọc', type: 'info' },
  [9]: { label: 'Đã giải quyết', type: 'success' },
};
