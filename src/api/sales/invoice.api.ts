import request from '@/common/utils/http';

export interface InvoiceSummaryResponse {
  id: number;
  invoiceNumber: string;
  date: string;
  totalAmount: number;
  type: string;
}

export interface InvoiceItemDto {
  itemName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceDetailResponse {
  id: number;
  invoiceNumber: string;
  date: string;
  totalAmount: number;
  items: InvoiceItemDto[];
  pdfDownloadUrl?: string;
}

export interface AdminInvoiceSummaryResponse {
  id: number;
  invoiceNumber: string;
  issueDate: string;
  customerName: string;
  customerPhone: string;
  customerIdCard: string;
  customerAddress: string;
  vehicleModel: string;
  vehicleVersion?: string;
  vehicleColor: string;
  vehicleType?: string;
  vehicleImage?: string;
  chassisNo: string;
  engineNo: string;
  vehiclePrice: number;
  registrationFee: number;
  insuranceFee: number;
  voucherCode?: string;
  depositPercentage?: number;
  totalAmount: number;
  paymentMethod: string;
  bankName?: string;
  status: string;
  salesPerson?: string;
  deliveryDate?: string;
  processedBy?: string;
  processedAt?: string;
  createdAt: string;
}

export interface AdminInvoiceDetailResponse {
  id: number;
  invoiceNumber: string;
  issueDate: string;
  customerName: string;
  customerPhone: string;
  customerIdCard: string;
  customerAddress: string;
  vehicleModel: string;
  vehicleVersion?: string;
  vehicleColor: string;
  vehicleType?: string;
  vehicleImage?: string;
  chassisNo: string;
  engineNo: string;
  vehiclePrice: number;
  registrationFee: number;
  insuranceFee: number;
  voucherCode?: string;
  depositPercentage?: number;
  totalAmount: number;
  paymentMethod: string;
  bankName?: string;
  status: string;
  salesPerson?: string;
  deliveryDate?: string;
  processedBy?: string;
  processedAt?: string;
  createdAt: string;
  paymentBreakdown: Array<{ method: string; amount: number; note?: string }>;
}

export interface CreateAdminInvoiceRequest {
  customerName: string;
  customerPhone: string;
  customerIdCard: string;
  customerAddress: string;
  vehicleModel: string;
  vehicleVersion?: string;
  vehicleColor: string;
  vehicleType?: string;
  vehicleImage?: string;
  chassisNo: string;
  engineNo: string;
  vehiclePrice: number;
  registrationFee: number;
  insuranceFee: number;
  paymentMethod: string;
  bankName?: string;
  salesPerson?: string;
  deliveryDate?: string;
  paymentBreakdown?: Array<{ method: string; amount: number; note?: string }>;
  voucherCode?: string;
  depositPercentage?: number;
}

export interface UpdateAdminInvoiceRequest {
  customerName: string;
  customerPhone: string;
  customerIdCard: string;
  customerAddress: string;
  vehicleModel: string;
  vehicleVersion?: string;
  vehicleColor: string;
  vehicleType?: string;
  vehicleImage?: string;
  chassisNo: string;
  engineNo: string;
  vehiclePrice: number;
  registrationFee: number;
  insuranceFee: number;
  paymentMethod: string;
  bankName?: string;
  status: string;
  salesPerson?: string;
  deliveryDate?: string;
  paymentBreakdown?: Array<{ method: string; amount: number; note?: string }>;
  voucherCode?: string;
  depositPercentage?: number;
}

export interface UpdateInvoiceStatusRequest {
  status: string;
  processedBy?: string;
}

export const invoiceApi = {
  getList() {
    return request.get<InvoiceSummaryResponse[]>({
      url: '/Client/GetMyInvoices',
    });
  },
  getDetail(id: number) {
    return request.get<InvoiceDetailResponse>({
      url: `/Client/GetInvoiceDetail?id=${encodeURIComponent(id)}`,
    });
  },
  getAdminList(params: {
    Page?: number;
    PageSize?: number;
    SortField?: string;
    SortOrder?: string;
    Filters?: string;
  }) {
    return request.get<{
      items: AdminInvoiceSummaryResponse[];
      totalCount: number;
      pageNumber: number;
      pageSize: number;
    }>({ url: '/AdminInvoices/GetInvoices', params });
  },
  getAdminDetail(id: number) {
    return request.get<AdminInvoiceDetailResponse>({
      url: `/AdminInvoices/GetInvoiceDetail?id=${encodeURIComponent(id)}`,
    });
  },
  createAdmin(data: CreateAdminInvoiceRequest) {
    return request.post<AdminInvoiceDetailResponse>({
      url: '/AdminInvoices/CreateInvoice',
      data,
    });
  },
  updateAdmin(id: number, data: UpdateAdminInvoiceRequest) {
    return request.put<AdminInvoiceDetailResponse>({
      url: `/AdminInvoices/UpdateInvoice?id=${encodeURIComponent(id)}`,
      data,
    });
  },
  updateAdminStatus(id: number, data: UpdateInvoiceStatusRequest) {
    return request.patch<AdminInvoiceDetailResponse>({
      url: `/AdminInvoices/UpdateInvoiceStatus?id=${encodeURIComponent(id)}`,
      data,
    });
  },
};
