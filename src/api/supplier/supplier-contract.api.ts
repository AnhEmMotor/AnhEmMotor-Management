import request from '@/common/utils/http';
import type { PagedResult } from '@/types/api';
import type {
  SupplierContractAuditLogDto,
  SupplierContractDto,
  SupplierContractListParams,
  SupplierContractMutation,
  SupplierContractStatisticsResponse,
  SupplierContractStatus,
} from '@/domain/supplier/contract.types';

export type {
  SupplierContractDto,
  SupplierContractListParams,
  SupplierContractStatisticsResponse,
} from '@/domain/supplier/contract.types';

const SUPPLIER_CONTRACT_STATUS_MAP: Record<string, number> = {
  draft: 0,
  pendingapproval: 1,
  active: 2,
  expired: 3,
  terminated: 4,
  completed: 5,
};

export const SupplierContractApi = {
  getList(params: SupplierContractListParams) {
    const { current, size, filters, sorts, ...rest } = params;
    return request.get<PagedResult<SupplierContractDto>>({
      url: '/SupplierContracts/GetSupplierContracts',
      params: {
        Page: current,
        PageSize: size,
        Filters: filters,
        Sorts: sorts,
        ...rest,
      },
    });
  },

  getById(id: string) {
    return request.get<SupplierContractDto>({
      url: `/SupplierContracts/GetSupplierContractById?id=${encodeURIComponent(id)}`,
    });
  },

  getAuditLogs(id: string) {
    return request.get<SupplierContractAuditLogDto[]>({
      url: `/SupplierContracts/GetSupplierContractAuditLogs?id=${encodeURIComponent(id)}`,
    });
  },

  getDeletedList(params: SupplierContractListParams) {
    const { current, size, filters, sorts, ...rest } = params;
    return request.get<PagedResult<SupplierContractDto>>({
      url: '/SupplierContracts/GetDeletedSupplierContracts',
      params: {
        Page: current,
        PageSize: size,
        Filters: filters,
        Sorts: sorts,
        ...rest,
      },
    });
  },

  create(data: SupplierContractMutation) {
    return request.post<SupplierContractDto>({
      url: '/SupplierContracts/CreateSupplierContract',
      data,
    });
  },

  update(id: string, data: SupplierContractMutation) {
    return request.put<SupplierContractDto>({
      url: `/SupplierContracts/UpdateSupplierContract?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  updateStatus(id: string, data: { status: SupplierContractStatus | number }) {
    const numericStatus =
      typeof data.status === 'number'
        ? data.status
        : (SUPPLIER_CONTRACT_STATUS_MAP[(data.status ?? '').toLowerCase()] ?? 0);
    return request.patch<SupplierContractDto>({
      url: '/SupplierContracts/UpdateSupplierContractStatus',
      params: { id, status: numericStatus },
    });
  },

  uploadFile(id: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<{ contractFilePath: string }>({
      url: `/SupplierContracts/UploadSupplierContractFile?id=${encodeURIComponent(id)}`,
      data: formData,
    });
  },

  delete(id: string) {
    return request.del({
      url: `/SupplierContracts/DeleteSupplierContract?id=${encodeURIComponent(id)}`,
    });
  },

  restore(id: string) {
    return request.post<SupplierContractDto>({
      url: `/SupplierContracts/RestoreSupplierContract?id=${encodeURIComponent(id)}`,
    });
  },

  getStatistics() {
    return request.get<SupplierContractStatisticsResponse>({
      url: '/SupplierContracts/GetSupplierContractStatistics',
    });
  },

  getSuppliersForSelect() {
    return request.get<{ id: number; name: string }[]>({
      url: '/SupplierContracts/GetSuppliersForSelect',
    });
  },
};
