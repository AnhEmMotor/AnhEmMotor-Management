import request from '@/common/utils/http';
import type {
  ReturnOrderDto,
  ReturnDetailDto,
  InspectReturnCommand,
} from '@/domain/logistics/returns.types';

export function getReturns(status?: string) {
  return request.get<ReturnOrderDto[]>({
    url: '/Logistics/GetReturns',
    params: { status: status || undefined },
  });
}

export function getReturnDetail(id: number) {
  return request.get<ReturnDetailDto>({
    url: `/Logistics/GetReturnDetail?id=${encodeURIComponent(id)}`,
  });
}

export function inspectReturn(id: number, data: InspectReturnCommand) {
  return request.post<void>({
    url: `/Logistics/InspectReturn?id=${encodeURIComponent(id)}`,
    data,
  });
}

export function rejectReturn(id: number, rejectionReason: string) {
  return request.post<void>({
    url: `/Logistics/RejectReturn?id=${encodeURIComponent(id)}`,
    data: { rejectionReason },
  });
}
