const ROLE_LABEL_MAP: Record<string, string> = {
  superadmin: 'Quản trị tối cao',
  admin: 'Quản trị viên',
  user: 'Người dùng',
  customer: 'Khách hàng',
  staff: 'Nhân viên',
  manager: 'Quản lý',
  technician: 'Kỹ thuật viên',
  accountant: 'Kế toán',
  warehouse: 'Thủ kho',
};

export function formatRoleLabel(name?: string): string {
  if (!name) return '—';
  const mapped = ROLE_LABEL_MAP[name.trim().toLowerCase()];
  return mapped || name;
}
