import request from '@/common/utils/http';

export const DebtApi = {
  getSuppliersWithDebt(params?: any) {
    return request.get<any>({
      url: '/DebtPayments/GetSuppliersWithDebt',
      params,
    });
  },

  exportExcel() {
    return request.get<Blob>({
      url: '/DebtPayments/ExportSupplierDebts',
      responseType: 'blob',
    });
  },

  paySupplierDebt(supplierId: number, amount: number, proofImageUrls?: string[]) {
    return request.post<any>({
      url: '/DebtPayments/PaySupplierDebt',
      params: { supplierId },
      data: {
        amount,
        proofImageUrls,
      },
    });
  },

  getSupplierDebtLogs(supplierId: number) {
    return request.get<any[]>({
      url: '/DebtPayments/GetSupplierDebtLogs',
      params: { supplierId },
    });
  },

  uploadProofImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<{ mediaFileId: number; url: string }>({
      url: '/DebtPayments/UploadDebtProofImage',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  getDebtLogProofImages(logId: number) {
    return request.get<string[]>({
      url: `/DebtPayments/GetDebtLogProofImages?id=${encodeURIComponent(logId)}`,
    });
  },

  updateProofImages(logId: number, proofImageUrls: string[]) {
    return request.put<any>({
      url: `/DebtPayments/UpdateDebtProofImages?id=${encodeURIComponent(logId)}`,
      data: {
        proofImageUrls,
      },
    });
  },

  getMissingProofs(params?: any) {
    return request.get<any>({
      url: '/DebtPayments/GetDebtLogsMissingProofs',
      params,
    });
  },
};
