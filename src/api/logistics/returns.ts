import request from '@/common/utils/http';
import type {
  ReturnOrderDto,
  ReturnDetailDto,
  InspectReturnCommand,
} from '@/domain/logistics/returns.types';

const RETURN_STATUS_MAP: Record<string, number> = {
  pending: 0,
  completed: 1,
  rejected: 2,
};

export function getReturns(status?: number | string) {
  const numericStatus =
    typeof status === 'number'
      ? status
      : status
        ? RETURN_STATUS_MAP[status.toLowerCase()]
        : undefined;
  return request.get<ReturnOrderDto[]>({
    url: '/Logistics/GetReturns',
    params: { status: numericStatus },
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
