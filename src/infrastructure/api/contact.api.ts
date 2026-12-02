import request from '@/common/utils/http';
import type { Contact } from '@/types';

export const SupportStatuses = ['New', 'Assigned', 'InProgress', 'Closed'] as const;
export const FeedbackStatuses = ['Pending', 'Read', 'Resolved'] as const;
export const CandidateStatuses = ['New', 'Interview', 'Offer', 'Rejected'] as const;

export interface PaginatedContactResponse {
  records: Contact.ContactItem[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export const ContactApi = {
  getPaginated(params: {
    contactType?: string;
    status?: string;
    assignedUserId?: string;
    page?: number;
    pageSize?: number;
  }) {
    return request.get<PaginatedContactResponse>({
      url: '/Contacts/GetPaginated',
      params,
    });
  },
  updateStatus(id: number, contactType: string, data: Contact.UpdateStatusRequest) {
    return request.patch<void>({
      url: `/Contacts/UpdateStatus?id=${encodeURIComponent(id)}&contactType=${contactType}`,
      data,
    });
  },
  reply(data: Contact.CreateReplyPayload) {
    return request.post<void>({ url: '/Contacts/Reply', data });
  },
  updateInternalNote(data: Contact.UpdateInternalNotePayload) {
    return request.patch<void>({ url: '/Contacts/UpdateInternalNote', data });
  },
  assign(id: number, assignedUserId: string | null) {
    return request.patch<void>({
      url: `/Contacts/Assign?id=${encodeURIComponent(id)}`,
      data: { assignedUserId },
    });
  },
  rateCustomer(id: number, data: Contact.SupportRatingPayload) {
    return request.post<void>({
      url: `/Contacts/RateSupportCustomer?id=${encodeURIComponent(id)}`,
      data,
    });
  },
  createSupportRequest(data: Contact.CreateSupportRequestPayload) {
    return request.post<Contact.CreateSupportRequestResponse>({
      url: '/Contacts/CreateSupportRequest',
      data: { request: data },
    });
  },
  createFeedback(data: Contact.CreateFeedbackPayload) {
    return request.post<number>({
      url: '/Contacts/CreateFeedback',
      data: { request: data },
    });
  },
  createJobApplication(data: Contact.CreateJobApplicationPayload) {
    return request.post<number>({
      url: '/Contacts/CreateJobApplication',
      data: { request: data },
    });
  },
};
