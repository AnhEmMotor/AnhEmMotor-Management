import type {
  ConfirmBookingUseCase,
  CreateBookingUseCase,
  GetBookingEventsUseCase,
} from '@/application/bookings/usecases';
import {
  RealConfirmBookingUseCase,
  RealCreateBookingUseCase,
  RealGetBookingEventsUseCase,
} from '@/application/bookings/usecases';

export interface BookingUseCases {
  getBookingEvents: GetBookingEventsUseCase;
  confirmBooking: ConfirmBookingUseCase;

  createBooking: CreateBookingUseCase;
}

export function createBookingUseCases(): BookingUseCases {
  return {
    getBookingEvents: new RealGetBookingEventsUseCase(),
    confirmBooking: new RealConfirmBookingUseCase(),
    createBooking: new RealCreateBookingUseCase(),
  };
}
