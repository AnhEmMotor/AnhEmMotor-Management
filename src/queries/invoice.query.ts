import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import {
  invoiceApi,
  type CreateAdminInvoiceRequest,
  type UpdateAdminInvoiceRequest,
  type UpdateInvoiceStatusRequest,
} from '@/api/sales/invoice.api';

export const invoiceKeys = {
  all: ['admin-invoices'] as const,
  list: (params: Record<string, unknown>) => [...invoiceKeys.all, 'list', params] as const,
};

export function useAdminInvoicesQuery(
  params: MaybeRefOrGetter<{
    Page?: number;
    PageSize?: number;
    SortField?: string;
    SortOrder?: string;
    Filters?: string;
  }>
) {
  const queryParams = computed(() => toValue(params));

  return useQuery({
    queryKey: computed(() => invoiceKeys.list(queryParams.value)),
    queryFn: () => invoiceApi.getAdminList(queryParams.value),
    staleTime: 30_000,
  });
}

export function useUpdateInvoiceStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateInvoiceStatusRequest }) =>
      invoiceApi.updateAdminStatus(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
}

export function useSaveInvoiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id?: number;
      data: CreateAdminInvoiceRequest | UpdateAdminInvoiceRequest;
    }) => {
      if (id) {
        return invoiceApi.updateAdmin(id, data as UpdateAdminInvoiceRequest);
      }
      return invoiceApi.createAdmin(data as CreateAdminInvoiceRequest);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
}
