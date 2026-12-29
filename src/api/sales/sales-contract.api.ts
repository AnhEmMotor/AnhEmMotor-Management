import request from '@/common/utils/http';
import type {
  SalesContractListDto,
  SalesContractDetailDto,
  CreateSalesContractRequest,
  UpdateSalesContractRequest,
  UpdateContractStatusRequest,
} from '@/domain/sales/contract.types';

const SALES_CONTRACT_STATUS_MAP: Record<string, number> = {
  draft: 0,
  pendingapproval: 1,
  approved: 2,
  signed: 3,
  fulfilled: 4,
  rejected: 5,
};

export const SalesContractApi = {
  getList(params: {
    current: number;
    size: number;
    keyword?: string;
    status?: string;
    vehicleModel?: string;
  }) {
    const { current, size, ...rest } = params;
    const filters = [
      rest.status ? `Status==${rest.status}` : '',
      rest.vehicleModel ? `VehicleModel@=*${rest.vehicleModel}` : '',
    ].filter(Boolean);
    return request.get<{ items: SalesContractListDto[]; totalCount: number }>({
      url: '/SalesContracts/GetSalesContracts',
      params: {
        Page: current,
        PageSize: size,
        keyword: rest.keyword,
        Filters: filters.length > 0 ? filters.join(',') : undefined,
      },
    });
  },

  getById(id: string) {
    return request.get<SalesContractDetailDto>({
      url: `/SalesContracts/GetSalesContractById?id=${encodeURIComponent(id)}`,
    });
  },

  create(data: CreateSalesContractRequest) {
    return request.post<SalesContractDetailDto>({
      url: '/SalesContracts/CreateSalesContract',
      data,
    });
  },

  update(id: string, data: UpdateSalesContractRequest) {
    return request.put<SalesContractDetailDto>({
      url: `/SalesContracts/UpdateSalesContract?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: string) {
    return request.del({
      url: `/SalesContracts/DeleteSalesContract?id=${encodeURIComponent(id)}`,
    });
  },

  uploadScannedFile(contractId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<{ scannedFileUrl: string }>({
      url: `/SalesContracts/UploadSalesContractScan?id=${encodeURIComponent(contractId)}`,
      data: formData,
    });
  },

  updateStatus(contractId: string, status: UpdateContractStatusRequest) {
    const numericStatus =
      typeof (status as any).status === 'number'
        ? (status as any).status
        : (SALES_CONTRACT_STATUS_MAP[(status.status ?? '').toLowerCase()] ?? 0);
    return request.patch<SalesContractDetailDto>({
      url: '/SalesContracts/UpdateSalesContractStatus',
      params: { id: contractId, status: numericStatus },
      data: { rejectReason: (status as any).rejectReason },
    });
  },

  submitForApproval(contractId: string) {
    return request.post<SalesContractDetailDto>({
      url: `/SalesContracts/SubmitSalesContractForApproval?id=${encodeURIComponent(contractId)}`,
    });
  },

  approve(contractId: string) {
    return request.post<SalesContractDetailDto>({
      url: `/SalesContracts/ApproveSalesContract?id=${encodeURIComponent(contractId)}`,
    });
  },

  reject(contractId: string, rejectReason: string) {
    return request.post<SalesContractDetailDto>({
      url: `/SalesContracts/RejectSalesContract?id=${encodeURIComponent(contractId)}`,
      data: { rejectReason },
    });
  },

  getStatistics() {
    return request.get<{
      draftCount: number;
      pendingApprovalCount: number;
      overdueCount: number;
      signedCount: number;
    }>({
      url: '/SalesContracts/GetStatistics',
    });
  },
};
