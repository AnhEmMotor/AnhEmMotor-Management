<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Check, Search, View } from '@element-plus/icons-vue';
import type { AdminInvoiceSummaryResponse } from '@/api/sales/invoice.api';
import { ProductApi } from '@/api/product/product.api';
import { VehicleApi, type Vehicle } from '@/api/vehicle/vehicle.api';
import { VoucherApi } from '@/api/voucher.api';
import { EmployeeApi, type EmployeeResponse } from '@/api/operations/employee.api';
import {
  useAdminInvoicesQuery,
  useSaveInvoiceMutation,
  useUpdateInvoiceStatusMutation,
} from '@/queries/invoice.query';

defineOptions({ name: 'SalesInvoices' });

const now = new Date();
const currentRealMonth = now.getMonth() + 1;
const currentRealYear = now.getFullYear();

function buildMonthRange(month: number, year: number = currentRealYear) {
  const mm = String(month).padStart(2, '0');
  const lastDay = String(new Date(year, month, 0).getDate()).padStart(2, '0');
  return {
    start: `${year}-${mm}-01`,
    end: `${year}-${mm}-${lastDay}`,
  };
}

const initialRange = buildMonthRange(currentRealMonth, currentRealYear);
const searchQuery = ref('');
const filterStatus = ref<string>('');
const selectedMonth = ref<number | null>(currentRealMonth);
const dateRange = reactive({ start: initialRange.start, end: initialRange.end });
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, idx) => idx + 1);
const pagination = reactive({ current: 1, size: 10 });

const invoicesQuery = useAdminInvoicesQuery({ Page: 1, PageSize: 200 });
const updateStatusMutation = useUpdateInvoiceStatusMutation();
const saveInvoiceMutation = useSaveInvoiceMutation();

const invoices = computed<AdminInvoiceSummaryResponse[]>(() => invoicesQuery.data.value?.items ?? []);
const totalCount = computed(
  () => invoicesQuery.data.value?.totalCount ?? invoices.value.length
);
const loadingList = computed(() => invoicesQuery.isFetching.value);
const actionLoading = computed(
  () => updateStatusMutation.isPending.value || saveInvoiceMutation.isPending.value
);

const dialog = reactive<{
  visible: boolean;
  invoice: AdminInvoiceSummaryResponse | null;
}>({
  visible: false,
  invoice: null,
});

const createDialog = reactive({
  visible: false,
  isEdit: false,
  editId: undefined as number | undefined,
  selectedVehicleId: undefined as number | undefined,
  form: {
    customerName: '',
    customerPhone: '',
    customerIdCard: '',
    customerAddress: '',
    vehicleModel: '',
    vehicleColor: '',
    chassisNo: '',
    engineNo: '',
    vehiclePrice: 0,
    registrationFee: 0,
    insuranceFee: 0,
    voucherCode: '',
    depositPercentage: 100,
    paymentMethod: 'transfer',
    bankName: '',
    salesPerson: '',
    deliveryDate: '',
    status: 'pending',
  },
});

const statusCounts = computed(() => {
  const all = invoices.value;
  return {
    pending: all.filter((i) => i.status === 'pending').length,
    processing: all.filter((i) => i.status === 'processing').length,
    completed: all.filter((i) => i.status === 'completed').length,
  };
});

const summaryTabs = computed(() => [
  { key: '', label: 'Tất cả hóa đơn', count: totalCount.value },
  { key: 'pending', label: 'Chờ xử lý', count: statusCounts.value.pending },
  { key: 'processing', label: 'Chờ Admin duyệt', count: statusCounts.value.processing },
  { key: 'completed', label: 'Đã hoàn tất', count: statusCounts.value.completed },
]);

const voucherOptions = ref<any[]>([]);
const salesStaffOptions = ref<EmployeeResponse[]>([]);
const vehicleOptions = ref<Vehicle[]>([]);
const vehicleLoading = ref(false);

const calculatedDiscount = computed(() => {
  if (!createDialog.form.voucherCode) return 0;
  const voucher = voucherOptions.value.find((v) => v.code === createDialog.form.voucherCode);
  if (!voucher) return 0;

  const vehiclePrice = createDialog.form.vehiclePrice || 0;
  if (voucher.discountType === 'PERCENT') {
    const raw = (vehiclePrice * voucher.discountValue) / 100;
    return voucher.maxDiscountAmount && raw > voucher.maxDiscountAmount
      ? voucher.maxDiscountAmount
      : raw;
  }
  return voucher.discountValue || 0;
});

const calculatedTotalAmount = computed(() =>
  Math.max(0, (createDialog.form.vehiclePrice || 0) - calculatedDiscount.value)
);

const calculatedDeposit = computed(
  () => (calculatedTotalAmount.value * (createDialog.form.depositPercentage || 0)) / 100
);

const calculatedRemaining = computed(() =>
  Math.max(0, calculatedTotalAmount.value - calculatedDeposit.value)
);

function toDateKey(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const filteredInvoices = computed(() => {
  let result = invoices.value;
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase().trim();
    result = result.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerPhone.toLowerCase().includes(q) ||
        inv.chassisNo.toLowerCase().includes(q) ||
        inv.engineNo.toLowerCase().includes(q) ||
        inv.vehicleModel.toLowerCase().includes(q)
    );
  }
  if (filterStatus.value) {
    result = result.filter((inv) => inv.status === filterStatus.value);
  }
  if (dateRange.start || dateRange.end) {
    result = result.filter((inv) => {
      const key = toDateKey(inv.issueDate || inv.createdAt);
      if (!key) return false;
      if (dateRange.start && key < dateRange.start) return false;
      if (dateRange.end && key > dateRange.end) return false;
      return true;
    });
  }
  return result;
});

const paginatedInvoices = computed(() => {
  const start = (pagination.current - 1) * pagination.size;
  return filteredInvoices.value.slice(start, start + pagination.size);
});

async function searchVehicles(keyword: string = '') {
  vehicleLoading.value = true;
  try {
    const filters = ['Status==Available'];
    if (keyword) filters.push(`VinNumber@=${keyword}`);
    const res = await VehicleApi.getList({
      current: 1,
      size: 50,
      Filters: filters.join(','),
    });
    vehicleOptions.value = res.items || [];
  } catch {
    vehicleOptions.value = [];
  } finally {
    vehicleLoading.value = false;
  }
}

async function handleVehicleChange(variantId: number) {
  const vehicle = vehicleOptions.value.find((v) => v.id === variantId);
  if (!vehicle) {
    createDialog.form.vehicleModel = '';
    createDialog.form.vehicleColor = '';
    createDialog.form.chassisNo = '';
    createDialog.form.engineNo = '';
    createDialog.form.vehiclePrice = 0;
    return;
  }

  createDialog.form.vehicleModel = vehicle.variantName || vehicle.productName || '';
  createDialog.form.vehicleColor = vehicle.colorName || '';
  createDialog.form.chassisNo = vehicle.vinNumber || '';
  createDialog.form.engineNo = vehicle.engineNumber || '';
  createDialog.form.vehiclePrice = 0;

  if (vehicle.productVariantId) {
    try {
      const variantData = await ProductApi.getVariantsForOutput({
        current: 1,
        size: 1,
        Filters: `id==${vehicle.productVariantId}`,
      });
      if (variantData.items?.length) {
        createDialog.form.vehiclePrice = variantData.items[0].price || 0;
      }
    } catch {
      // Fallback 0 when price lookup fails
    }
  }
}

function selectMonth(month: number) {
  if (selectedMonth.value === month) {
    selectedMonth.value = null;
    dateRange.start = '';
    dateRange.end = '';
    pagination.current = 1;
    return;
  }

  const baseYear = dateRange.start
    ? Number(dateRange.start.slice(0, 4)) || currentRealYear
    : currentRealYear;
  const range = buildMonthRange(month, baseYear);

  selectedMonth.value = month;
  dateRange.start = range.start;
  dateRange.end = range.end;
  pagination.current = 1;
}

function onDateRangeChange() {
  selectedMonth.value = null;
  pagination.current = 1;
}

function handlePageChange(page: number) {
  pagination.current = page;
}

function handleSizeChange(size: number) {
  pagination.size = size;
  pagination.current = 1;
}

function handleSearch() {
  pagination.current = 1;
}

function handleResetFilters() {
  const realNow = new Date();
  const realMonth = realNow.getMonth() + 1;
  const range = buildMonthRange(realMonth, realNow.getFullYear());

  searchQuery.value = '';
  filterStatus.value = '';
  selectedMonth.value = realMonth;
  dateRange.start = range.start;
  dateRange.end = range.end;
  pagination.current = 1;
  void invoicesQuery.refetch();
}

function handleView(row: AdminInvoiceSummaryResponse) {
  dialog.invoice = { ...row };
  dialog.visible = true;
}

async function handleApproveInvoice(invoice: AdminInvoiceSummaryResponse) {
  try {
    await ElMessageBox.confirm(
      `Xác nhận phê duyệt hóa đơn ${invoice.invoiceNumber}?`,
      'Phê duyệt hợp đồng',
      {
        confirmButtonText: 'Duyệt hợp đồng',
        cancelButtonText: 'Bỏ qua',
        type: 'success',
      }
    );

    await updateStatusMutation.mutateAsync({
      id: invoice.id,
      data: { status: 'completed', processedBy: 'Admin' },
    });

    ElMessage.success(`Đã phê duyệt hóa đơn ${invoice.invoiceNumber}`);
    if (dialog.invoice?.id === invoice.id) {
      dialog.invoice.status = 'completed';
    }
  } catch (e: unknown) {
    if (e !== 'cancel') {
      ElMessage.error('Không thể phê duyệt hóa đơn');
    }
  }
}

async function handleRejectInvoice(invoice: AdminInvoiceSummaryResponse) {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      `Nhập lý do từ chối hóa đơn ${invoice.invoiceNumber}:`,
      'Từ chối duyệt hóa đơn',
      {
        confirmButtonText: 'Xác nhận từ chối',
        cancelButtonText: 'Bỏ qua',
        inputPlaceholder: 'Nhập lý do từ chối...',
        inputType: 'textarea',
        type: 'warning',
      }
    );

    const processedBy = reason ? `Admin (Từ chối: ${reason})` : 'Admin (Từ chối)';
    await updateStatusMutation.mutateAsync({
      id: invoice.id,
      data: { status: 'rejected', processedBy },
    });

    ElMessage.warning(`Đã từ chối hóa đơn ${invoice.invoiceNumber}`);
    if (dialog.invoice?.id === invoice.id) {
      dialog.invoice.status = 'rejected';
      dialog.invoice.processedBy = processedBy;
    }
  } catch (e: unknown) {
    if (e !== 'cancel') {
      ElMessage.error('Không thể từ chối hóa đơn');
    }
  }
}

async function handleCancelInvoice(invoice: AdminInvoiceSummaryResponse) {
  try {
    await ElMessageBox.confirm(
      `Bạn có chắc chắn muốn hủy hóa đơn ${invoice.invoiceNumber}?`,
      'Xác nhận hủy hóa đơn',
      {
        confirmButtonText: 'Đồng ý hủy',
        cancelButtonText: 'Bỏ qua',
        type: 'warning',
      }
    );

    await updateStatusMutation.mutateAsync({
      id: invoice.id,
      data: { status: 'cancelled', processedBy: 'Admin' },
    });

    ElMessage.info(`Hóa đơn ${invoice.invoiceNumber} đã được hủy`);
    if (dialog.invoice?.id === invoice.id) {
      dialog.invoice.status = 'cancelled';
    }
  } catch (e: unknown) {
    if (e !== 'cancel') {
      ElMessage.error('Không thể hủy hóa đơn');
    }
  }
}

function handlePrintInvoice() {
  window.print();
}

async function fetchVouchers() {
  try {
    const res = await VoucherApi.getList({ current: 1, size: 50 });
    voucherOptions.value = res.items || [];
  } catch {
    voucherOptions.value = [];
  }
}

async function fetchSalesStaff() {
  try {
    const data = await EmployeeApi.getList();
    salesStaffOptions.value = data.filter(
      (e) => e.jobTitle && e.jobTitle.toLowerCase().includes('kinh doanh')
    );
  } catch {
    salesStaffOptions.value = [];
  }
}

async function handleSave() {
  if (!createDialog.form.customerName) {
    ElMessage.warning('Vui lòng nhập tên khách hàng');
    return;
  }
  if (!createDialog.form.customerPhone) {
    ElMessage.warning('Vui lòng nhập số điện thoại');
    return;
  }
  if (!createDialog.form.vehicleModel) {
    ElMessage.warning('Vui lòng chọn dòng xe');
    return;
  }

  try {
    await saveInvoiceMutation.mutateAsync({
      id: createDialog.isEdit ? createDialog.editId : undefined,
      data: createDialog.form,
    });
    ElMessage.success(
      createDialog.isEdit ? 'Cập nhật hóa đơn thành công' : 'Tạo hóa đơn thành công'
    );
    createDialog.visible = false;
  } catch (error: any) {
    ElMessage.error(
      error?.message || (createDialog.isEdit ? 'Lỗi khi cập nhật hóa đơn' : 'Lỗi khi tạo hóa đơn')
    );
  }
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('vi-VN');
}

function formatCurrency(value?: number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
  }).format(value ?? 0);
}

function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    pending: 'Chờ xử lý',
    processing: 'Chờ Admin duyệt',
    completed: 'Đã hoàn tất',
    rejected: 'Từ chối',
    cancelled: 'Đã hủy',
  };
  return map[status] || status;
}

function getStatusTagType(status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    pending: 'warning',
    processing: 'primary',
    completed: 'success',
    rejected: 'danger',
    cancelled: 'danger',
  };
  return map[status] || 'info';
}

function getPaymentLabel(method: string) {
  const map: Record<string, string> = {
    transfer: 'Chuyển khoản',
    cash: 'Tiền mặt',
    installment: 'Trả góp',
  };
  return map[method] || method;
}
</script>

<template>
  <div class="resp-page invoices-page">
    <ElCard shadow="never" class="invoice-list-card">
      <div class="filter-bar">
        <div class="filter-bar__left">
          <div class="filter-field">
            <span class="filter-field__label">Trạng thái</span>
            <ElSelect
              v-model="filterStatus"
              placeholder="Tất cả trạng thái"
              clearable
              size="default"
              class="filter-field__control"
              @change="handleSearch"
            >
              <ElOption label="Tất cả trạng thái" value="" />
              <ElOption label="Chờ xử lý" value="pending" />
              <ElOption label="Chờ Admin duyệt" value="processing" />
              <ElOption label="Đã hoàn tất" value="completed" />
              <ElOption label="Từ chối" value="rejected" />
              <ElOption label="Đã hủy" value="cancelled" />
            </ElSelect>
          </div>

          <div class="date-filter-block">
            <div class="month-pills">
              <ElButton
                v-for="m in MONTH_OPTIONS"
                :key="m"
                size="small"
                :type="selectedMonth === m ? 'primary' : 'default'"
                :plain="selectedMonth !== m"
                class="month-pill-btn"
                @click="selectMonth(m)"
              >
                T{{ m }}
              </ElButton>
            </div>

            <div class="date-range-group">
              <span class="date-range-group__label">Ngày lập</span>
              <ElDatePicker
                v-model="dateRange.start"
                type="date"
                placeholder="Từ ngày"
                format="DD/MM/YYYY"
                value-format="YYYY-MM-DD"
                class="date-range-group__picker"
                clearable
                @change="onDateRangeChange"
              />
              <span class="date-range-group__sep">đến</span>
              <ElDatePicker
                v-model="dateRange.end"
                type="date"
                placeholder="Đến ngày"
                format="DD/MM/YYYY"
                value-format="YYYY-MM-DD"
                class="date-range-group__picker"
                clearable
                @change="onDateRangeChange"
              />
            </div>
          </div>
        </div>

        <div class="filter-bar__right">
          <ElButton type="primary" plain @click="handleResetFilters">Tải lại</ElButton>
        </div>
      </div>

      <div class="table-toolbar">
        <div class="table-toolbar__size">
          <span>Hiển thị</span>
          <ElSelect
            v-model="pagination.size"
            size="small"
            class="table-toolbar__size-select"
            @change="handleSizeChange"
          >
            <ElOption :value="10" label="10" />
            <ElOption :value="20" label="20" />
            <ElOption :value="50" label="50" />
            <ElOption :value="100" label="100" />
          </ElSelect>
          <span>dữ liệu</span>
        </div>

        <div class="table-toolbar__search">
          <span>Tìm kiếm:</span>
          <ElInput
            v-model="searchQuery"
            placeholder="Nhập mã HĐ, khách hàng, SĐT, dòng xe..."
            clearable
            size="small"
            class="table-toolbar__search-input"
            @input="handleSearch"
          >
            <template #prefix>
              <ElIcon><Search /></ElIcon>
            </template>
          </ElInput>
        </div>
      </div>

      <ElTable
        v-loading="loadingList"
        :data="paginatedInvoices"
        border
        stripe
        class="invoice-table"
        style="width: 100%"
        @row-click="handleView"
      >
        <ElTableColumn label="Thao tác" min-width="180" align="center">
          <template #default="{ row }">
            <div class="table-actions" @click.stop>
              <ElButton
                v-if="row.status === 'processing' || row.status === 'pending'"
                class="action-badge action-badge--approve"
                type="success"
                size="small"
                plain
                :icon="Check"
                @click="handleView(row as AdminInvoiceSummaryResponse)"
              >
                Duyệt
              </ElButton>
              <ElButton
                class="action-badge action-badge--view"
                type="primary"
                size="small"
                plain
                :icon="View"
                @click="handleView(row as AdminInvoiceSummaryResponse)"
              >
                Xem
              </ElButton>
            </div>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Mã HĐ" min-width="220">
          <template #default="{ row }">
            <span class="invoice-code whitespace-nowrap">{{ row.invoiceNumber }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Ngày lập" min-width="145" align="center">
          <template #default="{ row }">
            <span class="cell-muted whitespace-nowrap">{{ formatDate(row.issueDate) }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Khách hàng" min-width="155">
          <template #default="{ row }">
            <span class="cell-primary whitespace-nowrap">{{ row.customerName }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Số điện thoại" min-width="135">
          <template #default="{ row }">
            <span class="cell-muted whitespace-nowrap">{{ row.customerPhone }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Dòng xe" min-width="175">
          <template #default="{ row }">
            <span class="cell-primary whitespace-nowrap">{{ row.vehicleModel }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Màu sắc" min-width="150">
          <template #default="{ row }">
            <span class="cell-muted whitespace-nowrap">{{ row.vehicleColor || '-' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Thanh toán" min-width="145">
          <template #default="{ row }">
            <span class="cell-primary whitespace-nowrap">{{
              getPaymentLabel(row.paymentMethod)
            }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Tổng tiền" min-width="150" align="right">
          <template #default="{ row }">
            <span class="cell-amount whitespace-nowrap">{{
              formatCurrency(row.totalAmount)
            }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Trạng thái" min-width="150" align="center">
          <template #default="{ row }">
            <ElTag :type="getStatusTagType(row.status)" effect="light">
              {{ getStatusLabel(row.status) }}
            </ElTag>
          </template>
        </ElTableColumn>
      </ElTable>

      <div class="pagination-bar">
        <span class="pagination-summary">
          Hiển thị
          {{ filteredInvoices.length ? (pagination.current - 1) * pagination.size + 1 : 0 }}
          tới
          {{ Math.min(pagination.current * pagination.size, filteredInvoices.length) }}
          của {{ filteredInvoices.length }} dữ liệu
        </span>
        <ElPagination
          v-model:currentPage="pagination.current"
          v-model:pageSize="pagination.size"
          :total="filteredInvoices.length"
          background
          layout="prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </ElCard>

    <ElDialog
      v-model="dialog.visible"
      width="min(760px, 94vw)"
      :close-on-click-modal="false"
      destroy-on-close
      class="invoice-detail-dialog"
    >
      <template #header>
        <div class="dialog-head">
          <h3 class="dialog-head__title">Chi tiết hóa đơn bán xe</h3>
          <div class="dialog-head__sub">
            <span class="dialog-head__code">{{ dialog.invoice?.invoiceNumber }}</span>
            <ElTag
              v-if="dialog.invoice"
              :type="getStatusTagType(dialog.invoice.status)"
              size="small"
              effect="light"
            >
              {{ getStatusLabel(dialog.invoice.status) }}
            </ElTag>
          </div>
        </div>
      </template>

      <div v-if="dialog.invoice" class="detail-form-wrap">
        <ElForm label-position="top" class="detail-form">
          <ElDivider content-position="left">Thông tin chung</ElDivider>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <ElFormItem label="Mã hóa đơn">
              <ElInput :model-value="dialog.invoice.invoiceNumber" readonly />
            </ElFormItem>
            <ElFormItem label="Trạng thái">
              <ElInput :model-value="getStatusLabel(dialog.invoice.status)" readonly />
            </ElFormItem>
            <ElFormItem label="Ngày lập">
              <ElInput :model-value="formatDate(dialog.invoice.issueDate)" readonly />
            </ElFormItem>
            <ElFormItem label="Hình thức thanh toán">
              <ElInput :model-value="getPaymentLabel(dialog.invoice.paymentMethod)" readonly />
            </ElFormItem>
          </div>

          <ElDivider content-position="left">Thông tin khách hàng</ElDivider>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <ElFormItem label="Họ tên">
              <ElInput :model-value="dialog.invoice.customerName" readonly />
            </ElFormItem>
            <ElFormItem label="Số điện thoại">
              <ElInput :model-value="dialog.invoice.customerPhone" readonly />
            </ElFormItem>
            <ElFormItem label="Số CCCD">
              <ElInput :model-value="dialog.invoice.customerIdCard || '-'" readonly />
            </ElFormItem>
            <ElFormItem label="Địa chỉ">
              <ElInput :model-value="dialog.invoice.customerAddress || '-'" readonly />
            </ElFormItem>
          </div>

          <ElDivider content-position="left">Thông tin phương tiện</ElDivider>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <ElFormItem label="Dòng xe">
              <ElInput :model-value="dialog.invoice.vehicleModel" readonly />
            </ElFormItem>
            <ElFormItem label="Màu sơn">
              <ElInput :model-value="dialog.invoice.vehicleColor || '-'" readonly />
            </ElFormItem>
            <ElFormItem label="Số khung">
              <ElInput :model-value="dialog.invoice.chassisNo || '-'" readonly />
            </ElFormItem>
            <ElFormItem label="Số máy">
              <ElInput :model-value="dialog.invoice.engineNo || '-'" readonly />
            </ElFormItem>
          </div>

          <ElDivider content-position="left">Thanh toán & Bàn giao</ElDivider>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <ElFormItem label="Giá xe niêm yết">
              <ElInput
                :model-value="
                  formatCurrency(dialog.invoice.vehiclePrice || dialog.invoice.totalAmount)
                "
                readonly
              />
            </ElFormItem>
            <ElFormItem label="Tổng thanh toán">
              <ElInput :model-value="formatCurrency(dialog.invoice.totalAmount)" readonly />
            </ElFormItem>
            <ElFormItem v-if="dialog.invoice.voucherCode" label="Mã giảm giá">
              <ElInput
                :model-value="`${dialog.invoice.voucherCode} (-${formatCurrency(
                  Math.max(0, (dialog.invoice.vehiclePrice || 0) - dialog.invoice.totalAmount)
                )})`"
                readonly
              />
            </ElFormItem>
            <ElFormItem
              :label="`Tiền đặt cọc (${dialog.invoice.depositPercentage ?? 100}%)`"
            >
              <ElInput
                :model-value="
                  formatCurrency(
                    ((dialog.invoice.totalAmount || 0) *
                      (dialog.invoice.depositPercentage ?? 100)) /
                      100
                  )
                "
                readonly
              />
            </ElFormItem>
            <ElFormItem
              v-if="(dialog.invoice.depositPercentage ?? 100) < 100"
              label="Còn lại khi nhận xe"
            >
              <ElInput
                :model-value="
                  formatCurrency(
                    Math.max(
                      0,
                      dialog.invoice.totalAmount -
                        (dialog.invoice.totalAmount * (dialog.invoice.depositPercentage || 0)) / 100
                    )
                  )
                "
                readonly
              />
            </ElFormItem>
            <ElFormItem label="Nhân viên bán hàng">
              <ElInput :model-value="dialog.invoice.salesPerson || '-'" readonly />
            </ElFormItem>
            <ElFormItem label="Ngày giao dự kiến">
              <ElInput
                :model-value="
                  dialog.invoice.deliveryDate ? formatDate(dialog.invoice.deliveryDate) : 'Chưa xếp'
                "
                readonly
              />
            </ElFormItem>
            <ElFormItem v-if="dialog.invoice.processedBy" label="Người xử lý">
              <ElInput
                :model-value="
                  dialog.invoice.processedAt
                    ? `${dialog.invoice.processedBy} (${formatDate(dialog.invoice.processedAt)})`
                    : dialog.invoice.processedBy
                "
                readonly
              />
            </ElFormItem>
          </div>
        </ElForm>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <div class="dialog-footer__left">
            <template
              v-if="dialog.invoice?.status === 'processing' || dialog.invoice?.status === 'pending'"
            >
              <ElButton
                type="success"
                :loading="actionLoading"
                @click="handleApproveInvoice(dialog.invoice)"
              >
                Duyệt hợp đồng
              </ElButton>
              <ElButton
                type="warning"
                plain
                :loading="actionLoading"
                @click="handleRejectInvoice(dialog.invoice)"
              >
                Từ chối
              </ElButton>
              <ElButton
                type="danger"
                plain
                :loading="actionLoading"
                @click="handleCancelInvoice(dialog.invoice)"
              >
                Hủy hóa đơn
              </ElButton>
            </template>
          </div>

          <div class="dialog-footer__right">
            <ElButton type="primary" plain @click="handlePrintInvoice">In hóa đơn</ElButton>
            <ElButton plain @click="dialog.visible = false">Đóng</ElButton>
          </div>
        </div>
      </template>
    </ElDialog>

    <ElDialog
      v-model="createDialog.visible"
      :title="createDialog.isEdit ? 'Chỉnh sửa hóa đơn' : 'Tạo hóa đơn bán xe mới'"
      width="min(720px, 94vw)"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <ElForm
        v-if="createDialog.visible"
        :model="createDialog.form"
        label-width="140px"
        label-position="right"
      >
        <ElDivider content-position="left">Thông tin khách hàng</ElDivider>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ElFormItem label="Họ tên" required>
            <ElInput v-model="createDialog.form.customerName" />
          </ElFormItem>
          <ElFormItem label="Số điện thoại" required>
            <ElInput v-model="createDialog.form.customerPhone" />
          </ElFormItem>
          <ElFormItem label="Số CCCD">
            <ElInput v-model="createDialog.form.customerIdCard" />
          </ElFormItem>
          <ElFormItem label="Địa chỉ">
            <ElInput v-model="createDialog.form.customerAddress" />
          </ElFormItem>
        </div>

        <ElDivider content-position="left">Thông tin xe</ElDivider>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ElFormItem label="Dòng xe" required>
            <ElSelect
              v-model="createDialog.selectedVehicleId"
              filterable
              remote
              reserve-keyword
              :remote-method="searchVehicles"
              :loading="vehicleLoading"
              placeholder="Tìm và chọn dòng xe"
              class="w-full"
              @change="handleVehicleChange"
              @focus="() => searchVehicles('')"
            >
              <ElOption
                v-for="v in vehicleOptions"
                :key="v.id"
                :label="`${v.productName || v.variantName || ''} (${v.vinNumber})`"
                :value="v.id"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="Màu sơn">
            <ElInput v-model="createDialog.form.vehicleColor" placeholder="VD: Đen nhám" />
          </ElFormItem>
          <ElFormItem label="Số khung" required>
            <ElInput v-model="createDialog.form.chassisNo" />
          </ElFormItem>
          <ElFormItem label="Số máy" required>
            <ElInput v-model="createDialog.form.engineNo" />
          </ElFormItem>
        </div>

        <ElDivider content-position="left">Chi tiết tài chính</ElDivider>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ElFormItem label="Giá xe" required label-width="auto">
            <ElInputNumber
              v-model="createDialog.form.vehiclePrice"
              :min="0"
              :step="1000000"
              controls-position="right"
              class="!w-full"
            />
          </ElFormItem>
          <ElFormItem label="Mã voucher" label-width="auto">
            <ElSelect
              v-model="createDialog.form.voucherCode"
              clearable
              placeholder="Chọn mã voucher"
              class="!w-full"
              @focus="fetchVouchers"
            >
              <ElOption
                v-for="v in voucherOptions"
                :key="v.id"
                :label="`${v.code} - ${
                  v.discountType === 'PERCENT'
                    ? `Giảm ${v.discountValue}%`
                    : `Giảm ${formatCurrency(v.discountValue)}`
                }`"
                :value="v.code"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="Tỷ lệ cọc" required label-width="auto">
            <ElSelect v-model="createDialog.form.depositPercentage" class="!w-full">
              <ElOption label="Thanh toán đủ (100%)" :value="100" />
              <ElOption label="50%" :value="50" />
              <ElOption label="30%" :value="30" />
              <ElOption label="20%" :value="20" />
              <ElOption label="10%" :value="10" />
              <ElOption label="Không cọc (0%)" :value="0" />
            </ElSelect>
          </ElFormItem>
        </div>

        <div class="detail-section mt-3">
          <div class="detail-rows">
            <div class="detail-row">
              <span>Giá xe</span>
              <strong>{{ formatCurrency(createDialog.form.vehiclePrice || 0) }}</strong>
            </div>
            <div v-if="calculatedDiscount > 0" class="detail-row">
              <span>Giảm giá (Voucher)</span>
              <strong>-{{ formatCurrency(calculatedDiscount) }}</strong>
            </div>
            <div class="detail-row">
              <span>Tổng thanh toán</span>
              <strong>{{ formatCurrency(calculatedTotalAmount) }}</strong>
            </div>
            <div class="detail-row">
              <span>Cần cọc ({{ createDialog.form.depositPercentage }}%)</span>
              <strong>{{ formatCurrency(calculatedDeposit) }}</strong>
            </div>
            <div v-if="calculatedRemaining > 0" class="detail-row">
              <span>Còn lại khi nhận xe</span>
              <strong>{{ formatCurrency(calculatedRemaining) }}</strong>
            </div>
          </div>
        </div>

        <ElDivider content-position="left">Thanh toán & Giao nhận</ElDivider>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ElFormItem label="Phương thức" required>
            <ElSelect v-model="createDialog.form.paymentMethod" class="w-full">
              <ElOption label="Chuyển khoản" value="transfer" />
              <ElOption label="Tiền mặt" value="cash" />
              <ElOption label="Trả góp" value="installment" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="Ngân hàng">
            <ElInput v-model="createDialog.form.bankName" placeholder="VD: Vietcombank" />
          </ElFormItem>
          <ElFormItem label="NV bán hàng">
            <ElSelect
              v-model="createDialog.form.salesPerson"
              placeholder="Chọn nhân viên"
              class="w-full"
              clearable
              @focus="fetchSalesStaff"
            >
              <ElOption
                v-for="staff in salesStaffOptions"
                :key="staff.id"
                :label="staff.fullName"
                :value="staff.fullName"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="Ngày giao dự kiến">
            <ElDatePicker
              v-model="createDialog.form.deliveryDate"
              type="date"
              placeholder="Chọn ngày giao xe"
              format="DD/MM/YYYY"
              value-format="YYYY-MM-DD"
              class="w-full"
            />
          </ElFormItem>
        </div>
      </ElForm>

      <template #footer>
        <ElButton @click="createDialog.visible = false">Hủy</ElButton>
        <ElButton type="primary" :loading="actionLoading" @click="handleSave">
          {{ createDialog.isEdit ? 'Lưu thay đổi' : 'Tạo hóa đơn' }}
        </ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<style scoped lang="scss">
.invoices-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px 12px;
}

.invoice-list-card {
  border-radius: 10px;

  :deep(.el-card__body) {
    padding: 18px 20px;
  }
}

.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);

  &__left,
  &__right {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }
}

.filter-field {
  display: flex;
  align-items: center;

  &__label {
    display: inline-flex;
    align-items: center;
    height: 32px;
    padding: 0 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color-light);
    border: 1px solid var(--el-border-color);
    border-right: 0;
    border-radius: 6px 0 0 6px;
    white-space: nowrap;
  }

  &__control {
    width: 190px;

    :deep(.el-select__wrapper) {
      border-radius: 0 6px 6px 0;
    }
  }
}

.date-filter-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.month-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.month-pill-btn {
  min-width: 36px;
  height: 26px !important;
  padding: 0 8px !important;
  margin-left: 0 !important;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.date-range-group {
  display: flex;
  align-items: center;

  &__label {
    display: inline-flex;
    align-items: center;
    height: 32px;
    padding: 0 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-secondary, #64748b);
    background-color: var(--el-fill-color-light, #f5f7fa);
    border: 1px solid var(--el-border-color, #dcdfe6);
    border-right: 0;
    border-radius: 6px 0 0 6px;
    white-space: nowrap;
  }

  &__sep {
    display: inline-flex;
    align-items: center;
    height: 32px;
    padding: 0 10px;
    font-size: 12px;
    color: var(--el-text-color-secondary, #64748b);
    background-color: var(--el-fill-color-light, #f5f7fa);
    border-top: 1px solid var(--el-border-color, #dcdfe6);
    border-bottom: 1px solid var(--el-border-color, #dcdfe6);
    white-space: nowrap;
  }

  &__picker {
    width: 145px !important;

    :deep(.el-input__wrapper) {
      border-radius: 0;
      box-shadow: 0 0 0 1px var(--el-border-color, #dcdfe6) inset;
    }

    &:last-child :deep(.el-input__wrapper) {
      border-radius: 0 6px 6px 0;
    }
  }
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 13px;
  color: var(--el-text-color-regular);

  &__size {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__size-select {
    width: 72px;
  }

  &__search {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__search-input {
    width: 280px;
    max-width: 100%;
  }
}

.invoice-table {
  font-size: 15px;

  :deep(th.el-table__cell) {
    padding: 15px 6px;
    font-size: 15px;
    font-weight: 700;
  }

  :deep(td.el-table__cell) {
    padding: 14px 6px;
    font-size: 15px;
  }
}

.invoice-code {
  font-size: 15px;
  font-weight: 700;
  color: var(--el-color-primary);
  font-variant-numeric: tabular-nums;
}

.cell-primary,
.cell-muted,
.cell-amount {
  font-size: 15px;
  font-weight: 400;
  color: var(--el-text-color-primary);
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}

.pagination-summary {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
}

.action-badge {
  height: 30px;
  padding: 0 12px;
  margin-left: 0 !important;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
}

.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
}

.dialog-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 28px;

  &__title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: var(--el-text-color-primary);
  }

  &__sub {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__code {
    font-size: 13px;
    color: var(--el-text-color-secondary);
    font-variant-numeric: tabular-nums;
  }
}

.detail-form-wrap {
  max-height: 68vh;
  overflow-y: auto;
  padding-right: 4px;
}

.detail-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }

  :deep(.el-form-item__label) {
    padding-bottom: 4px;
    font-size: 13px;
    font-weight: 500;
    color: var(--el-text-color-primary);
  }

  :deep(.el-divider--horizontal) {
    margin: 14px 0 12px;
  }

  :deep(.el-divider__text) {
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
  }
}

.detail-section {
  padding: 14px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-bg-color);
}

.detail-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  font-size: 13px;

  span {
    color: var(--el-text-color-secondary);
    flex-shrink: 0;
  }

  strong {
    font-weight: 500;
    color: var(--el-text-color-primary);
    text-align: right;
  }
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  &__left,
  &__right {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

@media (width <= 768px) {
  .invoices-page {
    padding: 8px;
  }

  .invoice-list-card {
    :deep(.el-card__body) {
      padding: 12px;
    }
  }

  .filter-bar {
    align-items: stretch;

    &__left,
    &__right {
      width: 100%;
    }
  }

  .filter-field {
    width: 100%;

    &__control {
      flex: 1;
      width: auto;
    }
  }

  .date-filter-block {
    width: 100%;
  }

  .date-range-group {
    flex-wrap: wrap;
    gap: 6px;

    &__label {
      border-right: 1px solid var(--el-border-color, #dcdfe6);
      border-radius: 6px;
    }

    &__sep {
      border: 0;
      background: transparent;
      padding: 0 4px;
    }

    &__picker {
      flex: 1 1 130px;
      width: auto !important;

      :deep(.el-input__wrapper),
      &:last-child :deep(.el-input__wrapper) {
        border-radius: 6px;
      }
    }
  }

  .table-toolbar {
    &__search {
      width: 100%;
    }

    &__search-input {
      flex: 1;
      width: auto;
    }
  }

  .pagination-bar {
    justify-content: center;
  }
}

@media (width <= 640px) {
  .invoice-table {
    font-size: 13.5px;

    :deep(th.el-table__cell),
    :deep(td.el-table__cell) {
      padding: 10px 4px;
      font-size: 13.5px;
    }
  }

  .invoice-code,
  .cell-primary,
  .cell-muted,
  .cell-amount {
    font-size: 13.5px;
  }

  .dialog-footer {
    justify-content: flex-end;
  }
}

@media print {
  @page {
    margin: 5mm !important;
  }

  body * {
    visibility: hidden;
  }

  .invoice-detail-dialog,
  .invoice-detail-dialog * {
    visibility: visible;
  }

  .invoice-detail-dialog {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
  }

  .invoice-detail-dialog :deep(.el-dialog__headerbtn),
  .invoice-detail-dialog :deep(.el-dialog__footer) {
    display: none !important;
  }
}
</style>
