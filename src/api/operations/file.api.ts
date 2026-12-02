import request from '@/common/utils/http';

export const FileApi = {
  uploadProductImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return request.post<any>({
      url: '/MediaFile/UploadProductImage',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  uploadNewsImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return request.post<any>({
      url: '/MediaFile/UploadNewsImage',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  uploadBannerImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return request.post<any>({
      url: '/MediaFile/UploadBannerImage',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  uploadManualImage(file: File, targetFileName: string) {
    const formData = new FormData();
    formData.append('file', file);

    return request.post<any>({
      url: `/MediaFile/UploadManualImage?targetFileName=${targetFileName}`,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};
