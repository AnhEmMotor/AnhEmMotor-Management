import request from '@/common/utils/http';
import type { Contact } from '@/types';

export const SupportStatuses = ['New', 'Assigned', 'InProgress', 'Closed'] as const;
export const FeedbackStatuses = ['Pending', 'Read', 'Resolved'] as const;
export const CandidateStatuses = ['New', 'Interview', 'Offer', 'Rejected'] as const;

export interface PaginatedContactResponse {
  items: Contact.ContactItem[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface AssignableContactUser {
  id: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
}

const CONTACT_STATUS_MAP: Record<string, number> = {
  new: 0,
  assigned: 1,
  inprogress: 2,
  closed: 3,
  interview: 4,
  offer: 5,
  rejected: 6,
  pending: 7,
  read: 8,
  resolved: 9,
};

function toContactStatusNumber(status?: number | string): number | undefined {
  if (status === undefined || status === null || status === '') return undefined;
  if (typeof status === 'number') return status;
  return CONTACT_STATUS_MAP[status.toLowerCase()];
}

export const ContactApi = {
  getPaginated(params: {
    contactType?: string;
    status?: number | string;
    assignedUserId?: string;
    page?: number;
    pageSize?: number;
  }) {
    return request.get<PaginatedContactResponse>({
      url: '/Contacts/GetPaginated',
      params: {
        ...params,
        status: toContactStatusNumber(params.status),
      },
    });
  },
  updateStatus(id: number, contactType: string, data: Contact.UpdateStatusRequest | { status: number | string }) {
    const status = toContactStatusNumber(data.status) ?? 0;
    return request.patch<void>({
      url: '/Contacts/UpdateStatus',
      params: { id, contactType, status },
    });
  },
  reply(data: Contact.CreateReplyPayload) {
    return request.post<number>({ url: '/Contacts/Reply', data });
  },
  updateInternalNote(data: Contact.UpdateInternalNotePayload) {
    return request.patch<void>({ url: '/Contacts/UpdateInternalNote', data });
  },
  createSupportRequest(data: Contact.CreateSupportRequestPayload) {
    return request.post<Contact.CreateSupportRequestResponse>({
      url: '/Contacts/CreateSupportRequest',
      data: { request: data },
    });
  },
  createFeedback(data: Contact.CreateFeedbackPayload) {
    return request.post<number>({ url: '/Contacts/CreateFeedback', data });
  },
  createJobApplication(data: Contact.CreateJobApplicationPayload) {
    return request.post<number>({
      url: '/Contacts/CreateJobApplication',
      data,
    });
  },
  assign(id: number, assignedUserId: string | null) {
    return request.patch<void>({
      url: `/Contacts/Assign?id=${encodeURIComponent(id)}`,
      data: { assignedUserId },
    });
  },
  getAssignableUsers() {
    return request.get<AssignableContactUser[]>({
      url: '/Contacts/GetAssignableUsers',
    });
  },
  rateCustomer(id: number, data: Contact.SupportRatingPayload) {
    return request.post<void>({
      url: `/Contacts/RateSupportCustomer?id=${encodeURIComponent(id)}`,
      data,
    });
  },
};
