import request from '@/common/utils/http';

export interface EmployeeResponse {
  id: number;
  userId: string;
  fullName: string;
  email: string;
  jobTitle: string;
  baseSalary: number;
  identityNumber: string;
  address: string;
  contractDate: string;
  bankName: string;
  bankAccountNumber: string;
  avatarUrl?: string;
}

export interface EmployeeUpsertRequest {
  fullName: string;
  email: string;
  jobTitle: string;
  baseSalary: number;
  identityNumber: string;
  address: string;
  contractDate: string;
  bankName: string;
  bankAccountNumber: string;
}

export const EmployeeApi = {
  getList() {
    return request.get<EmployeeResponse[]>({
      url: '/Employee/GetEmployees',
    });
  },
  getById(id: number) {
    return request.get<EmployeeResponse>({
      url: `/Employee/GetEmployeeById?id=${encodeURIComponent(id)}`,
    });
  },
  create(data: EmployeeUpsertRequest) {
    return request.post<number>({
      url: '/Employee/CreateEmployee',
      data,
    });
  },
  update(id: number, data: EmployeeUpsertRequest) {
    return request.put<number>({
      url: `/Employee/UpdateEmployee?id=${encodeURIComponent(id)}`,
      data,
    });
  },
  delete(id: number) {
    return request.del<number>({
      url: `/Employee/DeleteEmployee?id=${encodeURIComponent(id)}`,
    });
  },
};
