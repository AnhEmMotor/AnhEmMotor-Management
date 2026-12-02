import request from '@/common/utils/http';

export interface Booking {
  id: number;
  fullName: string;
  phoneNumber: string;
  email?: string;
  preferredDate: string;
  productVariantId?: number;
  variantName?: string;
  status: string;
  note?: string;
  bookingType: string;
  location?: string;
}

export const BookingApi = {
  getList() {
    return request.get<Booking[]>({
      url: '/Bookings/GetAll',
    });
  },

  confirm(id: number) {
    return request.post<void>({
      url: '/Bookings/Confirm',
      data: { bookingId: id },
    });
  },

  create(data: {
    fullName: string;
    email?: string;
    phoneNumber: string;
    productVariantId?: number;
    preferredDate: string;
    note: string;
    location?: string;
    bookingType: string;
  }) {
    return request.post<number>({
      url: '/Bookings/Create',
      data,
    });
  },

  update(
    id: number,
    data: {
      id: number;
      fullName: string;
      email?: string;
      phoneNumber: string;
      productVariantId?: number;
      preferredDate: string;
      note: string;
      location?: string;
      bookingType: string;
      status?: string;
    }
  ) {
    return request.put<boolean>({
      url: `/Bookings/Update?id=${encodeURIComponent(id)}`,
      data,
    });
  },

  delete(id: number) {
    return request.del<boolean>({
      url: `/Bookings/Delete?id=${encodeURIComponent(id)}`,
    });
  },
};
