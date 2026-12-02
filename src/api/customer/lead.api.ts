import request from '@/common/utils/http';

export interface Lead {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  score: number;
  status: string;
  source: string;
  interestedVehicle: string;
  address: string;
  addressDetail: string;
  ward: string;
  province: string;
  gender: string;
  birthday?: string | null;
  identificationNumber: string;
  isVerified: boolean;
  tier: string;
  points: number;
  saleId?: number | null;
  assignedToId?: string | null;
  assignedToName?: string | null;
  createdAt: string;
  activities?: LeadActivity[];
}

export interface LeadActivity {
  id: number;
  activityType: string;
  description: string;
  createdAt: string;
}

export interface LeadPipelineGroup {
  status: string;
  statusDisplayName: string;
  leads: Lead[];
}

export interface LeadListParams {
  Page?: number;
  PageSize?: number;
  Filters?: string;
  Sorts?: string;
}

export interface LeadPaginatedResponse<T = Lead> {
  items?: T[];
  totalCount?: number;
  records?: T[];
  total?: number;
}

export function fetchGetLeadList(params?: LeadListParams) {
  return request.get<Lead[] | LeadPaginatedResponse<Lead>>({
    url: '/Lead/GetLeads',
    params,
  });
}

export function fetchGetLeadDetail(id: number) {
  return request.get<Lead>({
    url: `/Lead/GetLeadById?id=${encodeURIComponent(id)}`,
  });
}

export function fetchUpdateLead(id: number, data: Partial<Lead>) {
  return request.put<number>({
    url: `/Lead/UpdateLead?id=${encodeURIComponent(id)}`,
    data,
  });
}

export function fetchGetLeadPipeline() {
  return request.get<LeadPipelineGroup[]>({
    url: '/Lead/GetPipeline',
  });
}

export function fetchAddLeadActivity(
  id: number,
  data: { activityType: string; description: string }
) {
  return request.post<number>({
    url: `/Lead/AddActivity?id=${encodeURIComponent(id)}`,
    data,
  });
}

export function fetchDeleteLead(id: number) {
  return request.del<boolean>({
    url: `/Lead/DeleteLead?id=${encodeURIComponent(id)}`,
  });
}

export function fetchAssignLead(id: number, userId: string | null) {
  return request.post<number>({
    url: `/Lead/AssignLead?id=${encodeURIComponent(id)}`,
    data: { userId },
  });
}

export function fetchCreateLead(data: Partial<Lead>) {
  return request.post<number>({
    url: '/Lead/CreateLead',
    data,
  });
}

export function fetchGetProfile360(id: number) {
  return request.get<Profile360Data>({
    url: `/Lead/GetProfile360?id=${encodeURIComponent(id)}`,
  });
}

export interface Profile360Data {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  score: number;
  status: string;
  source: string;
  interestedVehicle: string;
  address: string;
  addressDetail: string;
  ward: string;
  province: string;
  gender: string;
  birthday?: string;
  identificationNumber: string;
  createdAt: string;
  isVerified: boolean;
  tier: string;
  points: number;
  assignedToId?: string | null;
  assignedToName?: string | null;
  activities: LeadActivity[];
  outputs: OutputSummary[];
  vehicles: VehicleSummary[];
  careReminders: CareReminder[];
  timelineEvents: TimelineEvent[];
  summary: Profile360Summary;
  maintenanceHistories?: any[];
  warrantyClaims?: any[];
}

export interface OutputSummary {
  id: number;
  statusId?: string;
  statusDisplayName?: string;
  createdAt: string;
  lastStatusChangedAt?: string;
  total?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  items: OutputItemSummary[];
}

export interface OutputItemSummary {
  id?: number;
  productName?: string;
  count?: number;
  price?: number;
  coverImageUrl?: string;
}

export interface VehicleSummary {
  id: number;
  licensePlate?: string;
  vinNumber: string;
  engineNumber: string;
  purchaseDate: string;
  status: string;
  currentOdo: number;
}

export interface CareReminder {
  type: string;
  title: string;
  description: string;
  dueDate?: string;
  priority: string;
}

export interface TimelineEvent {
  date: string;
  type: string;
  title: string;
  description?: string;
  status?: string;
  relatedId?: number;
}

export interface Profile360Summary {
  activeOutputsCount: number;
  ownedVehiclesCount: number;
  overdueRemindersCount: number;
  lastInteractionDate?: string;
}
