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

  updateStatus(id: string, data: { status: SupplierContractStatus }) {
    return request.put<SupplierContractDto>({
      url: `/SupplierContracts/UpdateSupplierContract?id=${encodeURIComponent(id)}`,
      data,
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
