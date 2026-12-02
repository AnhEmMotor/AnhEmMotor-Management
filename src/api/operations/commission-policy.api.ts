import request from '@/common/utils/http';

export interface CommissionPolicyResponse {
  id: number;
  name: string;
  type: string;
  value: number;
  productId?: number;
  categoryId?: number;
  employeeId?: string;
  targetGroup?: string;
  effectiveDate: string;
  notes?: string;
  unit?: string;
  isActive: boolean;
}

export const commissionPolicyApi = {
  getAll() {
    return request.get<CommissionPolicyResponse[]>({
      url: '/CommissionPolicy/GetPolicies',
    });
  },
  getById(id: number) {
    return request.get<CommissionPolicyResponse>({
      url: `/CommissionPolicy/GetPolicyById?id=${encodeURIComponent(id)}`,
    });
  },
  create(data: Partial<CommissionPolicyResponse>) {
    return request.post<CommissionPolicyResponse>({
      url: '/CommissionPolicy/CreatePolicy',
      data,
    });
  },
  update(id: number, data: Partial<CommissionPolicyResponse>) {
    return request.put<CommissionPolicyResponse>({
      url: `/CommissionPolicy/UpdatePolicy?id=${encodeURIComponent(id)}`,
      data,
    });
  },
  delete(id: number) {
    return request.del({
      url: `/CommissionPolicy/DeletePolicy?id=${encodeURIComponent(id)}`,
    });
  },
};
