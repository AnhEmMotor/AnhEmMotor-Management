import request from '@/common/utils/http';

export interface ConversionToolResponse {
  id: number;
  type: string;
  name: string;
  content?: string;
  delaySeconds?: number;
  pages?: string;
  isActive: boolean;
  views: number;
  clicks: number;
  imageUrl?: string;
  url?: string;
  status?: string;
  leads: number;
}

export const conversionToolApi = {
  getAll(params?: Record<string, any>) {
    return request.get<ConversionToolResponse[]>({
      url: '/ConversionTool/GetListByFullParam',
      params,
    });
  },
  getById(id: number) {
    return request.get<ConversionToolResponse>({
      url: '/ConversionTool/GetById',
      params: { id },
    });
  },
  create(data: Partial<ConversionToolResponse>) {
    return request.post<ConversionToolResponse>({
      url: '/ConversionTool/Create',
      params: data,
      paramsAsQuery: true,
    });
  },
  update(id: number, data: Partial<ConversionToolResponse>) {
    return request.put<ConversionToolResponse>({
      url: '/ConversionTool/Update',
      params: { ...data, id },
      paramsAsQuery: true,
    });
  },
  delete(id: number) {
    return request.del<boolean>({
      url: '/ConversionTool/Delete',
      params: { id },
    });
  },
};
