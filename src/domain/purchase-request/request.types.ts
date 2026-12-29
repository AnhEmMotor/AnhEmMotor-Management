export interface CreatePurchaseRequestItemRequest {
  productVariantId?: number;
  productVariantColorId?: number;
  quantity?: number;
  supplierId?: number;
  unitPrice?: number;
  productQuotationId?: number;
}

export interface CreatePurchaseRequest {
  note?: string;
  items: CreatePurchaseRequestItemRequest[];
}

export interface UpdatePurchaseRequestItemRequest {
  id?: number;
  productVariantId?: number;
  productVariantColorId?: number;
  quantity?: number;
  supplierId?: number;
  unitPrice?: number;
  productQuotationId?: number;
}

export interface UpdatePurchaseRequest {
  id: number;
  note?: string;
  items: UpdatePurchaseRequestItemRequest[];
}

export interface PurchaseRequestItemResponse {
  id: number;
  productVariantId: number;
  productName?: string;
  productVariantColorId?: number;
  productVariantColorName?: string;
  quantity: number;
  supplierId?: number;
  supplierName?: string;
  unitPrice?: number;
  productQuotationId?: number;

  importedQuantity?: number | null;
  pendingQuantity?: number | null;
  unimportedQuantity?: number | null;
}

export interface PurchaseRequestDetailResponse {
  id: number;
  status: string;
  note?: string;
  createdBy?: string;
  createdByName?: string;
  approvedBy?: string;
  approvedByName?: string;
  sentByName?: string;
  rejectedByName?: string;
  createdAt?: string;
  items: PurchaseRequestItemResponse[];
}

export interface PurchaseRequestListResponse {
  id: number;
  status: string;
  note?: string;
  createdByName?: string;
  createdAt?: string;
  totalItems: number;
  paidAmount: number;
  isFullyImported: boolean;
}

export interface PurchaseRequestList {
  items: PurchaseRequestListResponse[];
  totalCount: number;
}

export interface PurchaseRequestQuotedPriceResponse {
  productVariantId: number;
  productVariantColorId?: number;
  supplierId: number;
  supplierName: string;
  quotePrice: number;
  note?: string;
  productQuotationId: number;
}

export enum EN_PurchaseRequest_Status {
  Deleted = -1,
  Draft = 0,
  Sent = 1,
  Approve = 2,
  Reject = 3,
}

export interface ApprovedPurchaseRequestItemResponse {
  id: number;
  productVariantId: number;
  productName?: string;
  productVariantColorId?: number;
  productVariantColorName?: string;
  quantity: number;
  supplierId?: number;
  supplierName?: string;
  unitPrice?: number;
  quotationId?: number;

  unimportedQuantity: number;
  needVin: boolean;
}

export interface ApprovedPurchaseRequestDetailResponse {
  id: number;
  note?: string;
  createdBy?: string;
  createdByName?: string;
  approvedBy?: string;
  approvedByName?: string;
  createdAt?: string;
  items: ApprovedPurchaseRequestItemResponse[];
}
