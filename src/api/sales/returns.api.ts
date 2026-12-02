import request from '@/common/utils/http';
import type {
  ReturnRequestItem,
  ReturnRequestDetail,
  ReturnRequestListResponse,
  CreateReturnRequestCommand,
  CreateCancelRequestCommand,
} from '@/domain/sales/returns.types';

export function getReturnRequests(params?: any) {
  return request.get<ReturnRequestListResponse>({
    url: '/Returns/GetReturnRequests',
    params,
  });
}

export function getReturnRequestDetail(id: number) {
  return request.get<ReturnRequestDetail>({
    url: `/Returns/GetReturnRequestDetail?id=${encodeURIComponent(id)}`,
  });
}

export interface ProcessReturnRequest {
  status: string;
  rejectionReason?: string;
  returnAction?: string;
  note?: string;
}

export function createReturnRequest(data: CreateReturnRequestCommand) {
  return request.post<ReturnRequestDetail>({
    url: '/Returns/CreateReturnRequest',
    data,
  });
}

export function createCancelRequest(data: CreateCancelRequestCommand) {
  return request.post<ReturnRequestDetail>({
    url: '/api/v1/sales/returns/cancel',
    data,
  });
}

export function processReturnRequest(id: number, data: ProcessReturnRequest) {
  return request.put<ReturnRequestDetail>({
    url: `/Returns/ProcessReturnRequest?id=${encodeURIComponent(id)}`,
    data,
  });
}

export function updateReturnRequestStatus(id: number, statusId: string) {
  return request.patch<ReturnRequestDetail>({
    url: `/api/v1/sales/returns/${id}/status`,
    data: { statusId },
  });
}
