<script setup lang="ts">
import dayjs from 'dayjs';
import { useRouter } from 'vue-router';
import { computed, ref } from 'vue';
import { Refresh, Plus, Check, CloseBold, Document, Edit, Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import type { BookingAppointment } from '@/domain/bookingAppointments/types';
import { BookingAppointmentApi } from '@/api/booking-appointment.api';

defineOptions({ name: 'BookingAppointmentList' });

const router = useRouter();
const loading = ref(false);
const tableRef = ref();
const data = ref<BookingAppointment[]>([]);
const allValidItems = ref<BookingAppointment[]>([]);
const searchParams = ref<any>({
  keyword: '',
  serviceType: '',
  status: '',
  dateStart: '',
  dateEnd: '',
});
const selectedMonth = ref<number | null>(null);
const currentRealYear = new Date().getFullYear();
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, idx) => idx + 1);
const pagination = ref<any>({ current: 1, size: 10, total: 0 });

const formMode = ref<'create' | 'edit' | 'detail'>('create');

const paginationSummary = computed(() => {
  const total = pagination.value.total || 0;
  if (total === 0) return 'Hiển thị 0 tới 0 của 0 dữ liệu';
  const start = (pagination.value.current - 1) * pagination.value.size + 1;
  const end = Math.min(pagination.value.current * pagination.value.size, total);
  return `Hiển thị ${start} tới ${end} của ${total} dữ liệu`;
});

const selectMonth = (month: number) => {
  if (selectedMonth.value === month) {
    selectedMonth.value = null;
    searchParams.value.dateStart = '';
    searchParams.value.dateEnd = '';
  } else {
    selectedMonth.value = month;
    const mm = String(month).padStart(2, '0');
    const lastDay = String(new Date(currentRealYear, month, 0).getDate()).padStart(2, '0');
    searchParams.value.dateStart = `${currentRealYear}-${mm}-01`;
    searchParams.value.dateEnd = `${currentRealYear}-${mm}-${lastDay}`;
  }
  pagination.value.current = 1;
  applyLocalFilterAndPagination();
};

const onDateRangeChange = () => {
  selectedMonth.value = null;
  pagination.value.current = 1;
  applyLocalFilterAndPagination();
};

const handleRowCommand = (command: string, row: BookingAppointment) => {
  switch (command) {
    case 'confirm':
      openConfirmDialog(row);
      break;
    case 'edit':
      openEditDialog(row);
      break;
    case 'cancel':
      openCancelDialog(row);
      break;
    case 'detail':
      openDetail(row);
      break;
  }
};

const statusTagType = (status: string) => {
  switch (status) {
    case 'Confirmed':
      return 'success';
    case 'Cancelled':
      return 'danger';
    case 'Pending':
      return 'warning';
    default:
      return 'info';
  }
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    Pending: 'Đang chờ xác nhận',
    Confirmed: 'Xác nhận',
    Cancelled: 'Đã hủy',
  };
  return map[status] || status;
};

const searchItems = [
  {
    key: 'keyword',
    label: 'Từ khóa',
    prop: 'keyword',
    type: 'text',
    placeholder: 'Tên / SĐT',
  },
  {
    key: 'serviceType',
    label: 'Loại dịch vụ',
    prop: 'serviceType',
    type: 'select',
    options: [
      { label: 'Sửa chữa', value: 'RepairService' },
      { label: 'Bảo hành', value: 'WarrantyService' },
    ],
  },
  {
    key: 'status',
    label: 'Trạng thái',
    prop: 'status',
    type: 'select',
    options: [
      { label: 'Đang chờ xác nhận', value: 'Pending' },
      { label: 'Đã xác nhận', value: 'Confirmed' },
      { label: 'Đã hủy', value: 'Cancelled' },
    ],
  },
  {
    key: 'dateRange',
    label: 'Thời gian',
    prop: 'dateRange',
    span: 8,
  },
];

const applyLocalFilterAndPagination = () => {
  let filtered = allValidItems.value;

  if (searchParams.value.keyword) {
    const q = searchParams.value.keyword.toLowerCase();
    filtered = filtered.filter(
      (x) =>
        (x.fullName || '').toLowerCase().includes(q) || (x.phone || '').toLowerCase().includes(q)
    );
  }
  if (searchParams.value.serviceType) {
    filtered = filtered.filter((x) => x.serviceType === searchParams.value.serviceType);
  }
  if (searchParams.value.status) {
    filtered = filtered.filter((x) => x.status === searchParams.value.status);
  }
  if (searchParams.value.dateStart || searchParams.value.dateEnd) {
    const startStr = searchParams.value.dateStart;
    const endStr = searchParams.value.dateEnd;
    filtered = filtered.filter((x) => {
      const rawDate = x.appointmentAt || x.preferredDate || x.createdAt;
      if (!rawDate) return false;
      const d = dayjs(rawDate).format('YYYY-MM-DD');
      if (startStr && d < startStr) return false;
      if (endStr && d > endStr) return false;
      return true;
    });
  }

  pagination.value.total = filtered.length;
  const start = (pagination.value.current - 1) * pagination.value.size;
  const end = start + pagination.value.size;
  data.value = filtered.slice(start, end);
};

const handleReset = () => {
  selectedMonth.value = null;
  searchParams.value = {
    keyword: '',
    serviceType: '',
    status: '',
    dateStart: '',
    dateEnd: '',
  };
  pagination.value.current = 1;
  applyLocalFilterAndPagination();
};

const handleSizeChange = (size: number) => {
  pagination.value.size = size;
  pagination.value.current = 1;
  applyLocalFilterAndPagination();
};

const handleCurrentChange = (current: number) => {
  pagination.value.current = current;
  applyLocalFilterAndPagination();
};

const refreshData = async () => {
  await fetchData();
};

const fetchData = async () => {
  loading.value = true;
  try {
    const res = await BookingAppointmentApi.getList({
      Page: 1,
      PageSize: 5000,
      Sorts: 'createdAt desc',
    });
    allValidItems.value = res.items || [];
    applyLocalFilterAndPagination();
  } catch (err: any) {
    allValidItems.value = [];
    data.value = [];
    pagination.value.total = 0;
    ElMessage.error(err?.message || 'Không thể tải danh sách lịch hẹn');
  } finally {
    loading.value = false;
  }
};

const formDialogVisible = ref(false);
const isEdit = ref(false);
const editId = ref<number | null>(null);
const submitting = ref(false);
const form = ref({
  fullName: '',
  phone: '',
  email: '',
  serviceType: '',
  preferredDate: '',
  preferredTimeSlot: '',
  showroom: '',
  notes: '',
});

const resetForm = () => {
  form.value = {
    fullName: '',
    phone: '',
    email: '',
    serviceType: '',
    preferredDate: '',
    preferredTimeSlot: '',
    showroom: '',
    notes: '',
  };
};

const openDetail = async (row: BookingAppointment) => {
  formMode.value = 'detail';
  isEdit.value = false;
  editId.value = row.id;
  form.value = {
    fullName: row.fullName,
    phone: row.phone,
    email: row.email || '',
    serviceType: row.serviceType || '',
    preferredDate: row.preferredDate || '',
    preferredTimeSlot: row.preferredTimeSlot || '',
    showroom: row.showroom || '',
    notes: row.notes || '',
  };
  formDialogVisible.value = true;
};

const openCreateDialog = () => {
  formMode.value = 'create';
  isEdit.value = false;
  editId.value = null;
  resetForm();
  formDialogVisible.value = true;
};

const openEditDialog = (row: BookingAppointment) => {
  formMode.value = 'edit';
  isEdit.value = true;
  editId.value = row.id;
  form.value = {
    fullName: row.fullName,
    phone: row.phone,
    email: row.email || '',
    serviceType: row.serviceType || '',
    preferredDate: row.preferredDate || '',
    preferredTimeSlot: row.preferredTimeSlot || '',
    showroom: row.showroom || '',
    notes: row.notes || '',
  };
  formDialogVisible.value = true;
};

const submitForm = async () => {
  if (!form.value.fullName.trim() || !form.value.phone.trim()) {
    ElMessage.warning('Vui lòng nhập họ tên và số điện thoại');
    return;
  }
  submitting.value = true;
  try {
    if (isEdit.value && editId.value) {
      await BookingAppointmentApi.update(editId.value, {
        fullName: form.value.fullName,
        phone: form.value.phone,
        email: form.value.email || undefined,
        serviceType: form.value.serviceType || undefined,
        preferredDate: form.value.preferredDate || undefined,
        preferredTimeSlot: form.value.preferredTimeSlot || undefined,
        showroom: form.value.showroom || undefined,
        notes: form.value.notes || undefined,
      });
      ElMessage.success('Cập nhật lịch hẹn thành công');
    } else {
      await BookingAppointmentApi.create({
        fullName: form.value.fullName,
        phone: form.value.phone,
        email: form.value.email || undefined,
        serviceType: form.value.serviceType || undefined,
        preferredDate: form.value.preferredDate || undefined,
        preferredTimeSlot: form.value.preferredTimeSlot || undefined,
        showroom: form.value.showroom || undefined,
        notes: form.value.notes || undefined,
      });
      ElMessage.success('Tạo lịch hẹn thành công');
    }
    formDialogVisible.value = false;
    await refreshData();
  } catch (err: any) {
    ElMessage.error(err?.message || 'Thao tác thất bại');
  } finally {
    submitting.value = false;
  }
};

const confirmDialogVisible = ref(false);
const confirmRow = ref<BookingAppointment>({} as BookingAppointment);
const confirmForm = ref({ appointmentAt: '' as string | null });

const openConfirmDialog = (row: BookingAppointment) => {
  confirmRow.value = row;
  confirmForm.value.appointmentAt = row.appointmentAt || null;
  confirmDialogVisible.value = true;
};

const submitConfirm = async () => {
  submitting.value = true;
  try {
    await BookingAppointmentApi.confirm(
      confirmRow.value.id,
      confirmForm.value.appointmentAt || undefined
    );
    ElMessage.success('Xác nhận lịch hẹn thành công');
    confirmDialogVisible.value = false;
    await refreshData();
  } catch (err: any) {
    ElMessage.error(err?.message || 'Xác nhận thất bại');
  } finally {
    submitting.value = false;
  }
};

const cancelDialogVisible = ref(false);
const cancelRow = ref<BookingAppointment>({} as BookingAppointment);
const cancelForm = ref({ cancelReason: '' });

const openCancelDialog = (row: BookingAppointment) => {
  cancelRow.value = row;
  cancelForm.value.cancelReason = '';
  cancelDialogVisible.value = true;
};

const submitCancel = async () => {
  submitting.value = true;
  try {
    await BookingAppointmentApi.cancel(
      cancelRow.value.id,
      cancelForm.value.cancelReason || undefined
    );
    ElMessage.success('Đã hủy lịch hẹn');
    cancelDialogVisible.value = false;
    await refreshData();
  } catch (err: any) {
    ElMessage.error(err?.message || 'Hủy lịch thất bại');
  } finally {
    submitting.value = false;
  }
};

const handleCreateOrder = (row: BookingAppointment) => {
  if (row.serviceType === 'WarrantyService') {
    router.push({
      path: '/factory/workshop/warranty',
      query: { phone: row.phone, action: 'create' },
    });
  } else {
    router.push({
      path: '/factory/workshop/repair',
      query: { phone: row.phone, action: 'create' },
    });
  }
};

const goToRepair = (row: BookingAppointment) => {
  router.push({
    path: '/factory/workshop/repair-history/create',
    query: { phone: row.phone, serviceType: 'RepairService' },
  });
};

const goToWarranty = (row: BookingAppointment) => {
  router.push({
    path: '/factory/workshop/warranty',
    query: { phone: row.phone, action: 'create' },
  });
};

refreshData();
</script>

<template>
  <div class="resp-page">
    <ElCard shadow="never" class="standard-list-card">
      <div class="filter-bar">
        <div class="filter-bar__left">
          <div class="filter-field">
            <span class="filter-field__label">Trạng thái</span>
            <ElSelect
              v-model="searchParams.status"
              placeholder="Tất cả trạng thái"
              clearable
              class="filter-field__control"
              @change="applyLocalFilterAndPagination"
            >
              <ElOption label="Đang chờ xác nhận" value="Pending" />
              <ElOption label="Đã xác nhận" value="Confirmed" />
              <ElOption label="Đã hủy" value="Cancelled" />
            </ElSelect>
          </div>

          <div class="filter-field">
            <span class="filter-field__label">Loại dịch vụ</span>
            <ElSelect
              v-model="searchParams.serviceType"
              placeholder="Tất cả dịch vụ"
              clearable
              class="filter-field__control"
              @change="applyLocalFilterAndPagination"
            >
              <ElOption label="Sửa chữa" value="RepairService" />
              <ElOption label="Bảo hành" value="WarrantyService" />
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
              <span class="date-range-group__label">Ngày hẹn</span>
              <ElDatePicker
                v-model="searchParams.dateStart"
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
                v-model="searchParams.dateEnd"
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
          <ElButton :icon="Refresh" plain type="primary" :loading="loading" @click="handleReset">
            Tải lại
          </ElButton>
          <ElButton type="primary" :icon="Plus" :loading="loading" @click="openCreateDialog">
            Tạo lịch hẹn
          </ElButton>
        </div>
      </div>

      <div class="table-toolbar">
        <div class="table-toolbar__size">
          <span>Hiển thị</span>
          <ElSelect
            :model-value="pagination.size"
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
            v-model="searchParams.keyword"
            placeholder="Nhập họ tên hoặc SĐT..."
            clearable
            size="small"
            class="table-toolbar__search-input"
            @input="applyLocalFilterAndPagination"
          >
            <template #prefix>
              <ElIcon><Search /></ElIcon>
            </template>
          </ElInput>
        </div>
      </div>

      <ElTable v-loading="loading" :data="data" border stripe class="w-full" row-key="id">
        <ElTableColumn label="Thao tác" width="130" align="center">
          <template #default="{ row }">
            <ElDropdown
              trigger="click"
              @command="(cmd: string) => handleRowCommand(cmd, row as BookingAppointment)"
            >
              <ElButton size="small" plain>
                Hành động
                <ArtSvgIcon icon="ri:arrow-down-s-line" class="ml-1" />
              </ElButton>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem v-if="row.status === 'Pending'" command="confirm">
                    <ElIcon><Check /></ElIcon>
                    Xác nhận
                  </ElDropdownItem>
                  <ElDropdownItem
                    v-if="row.status === 'Pending' || row.status === 'Confirmed'"
                    command="edit"
                  >
                    <ElIcon><Edit /></ElIcon>
                    Chỉnh sửa
                  </ElDropdownItem>
                  <ElDropdownItem
                    v-if="row.status === 'Pending' || row.status === 'Confirmed'"
                    command="cancel"
                    class="text-[var(--el-color-danger)]"
                  >
                    <ElIcon><CloseBold /></ElIcon>
                    Hủy lịch hẹn
                  </ElDropdownItem>
                  <ElDropdownItem command="detail" divided>
                    <ElIcon><Document /></ElIcon>
                    Chi tiết
                  </ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="id" label="Mã LH" min-width="95" align="center">
          <template #default="{ row }">
            <button
              type="button"
              class="code-highlight bg-transparent border-0 p-0 cursor-pointer hover:underline"
              @click="openDetail(row as BookingAppointment)"
            >
              #{{ row.id }}
            </button>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="fullName" label="Họ tên" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-standard font-medium">{{ row.fullName || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="phone" label="SĐT" min-width="130">
          <template #default="{ row }">
            <span class="cell-standard">{{ row.phone || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="serviceType" label="Loại dịch vụ" min-width="130" align="center">
          <template #default="{ row }">
            <ElButton
              v-if="row.serviceType === 'RepairService'"
              link
              type="primary"
              @click="goToRepair(row as BookingAppointment)"
            >
              Sửa chữa
            </ElButton>
            <ElButton
              v-else-if="row.serviceType === 'WarrantyService'"
              link
              type="warning"
              @click="goToWarranty(row as BookingAppointment)"
            >
              Bảo hành
            </ElButton>
            <span v-else class="cell-standard">—</span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Ngày / giờ hẹn" min-width="160" align="center">
          <template #default="{ row }">
            <span class="cell-standard">
              {{
                row.appointmentAt
                  ? dayjs(row.appointmentAt).format('DD/MM/YYYY HH:mm')
                  : row.preferredDate
                    ? dayjs(row.preferredDate).format('DD/MM/YYYY')
                    : '—'
              }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="status" label="Trạng thái" min-width="165" align="center">
          <template #default="{ row }">
            <ElTag :type="statusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </ElTag>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="confirmedByName" label="Xác nhận bởi" min-width="145">
          <template #default="{ row }">
            <span class="cell-standard">{{ row.confirmedByName || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="createdAt" label="Tạo lúc" min-width="155" align="center">
          <template #default="{ row }">
            <span class="cell-standard">
              {{ row.createdAt ? dayjs(row.createdAt).format('DD/MM/YYYY HH:mm') : '—' }}
            </span>
          </template>
        </ElTableColumn>
      </ElTable>

      <div class="pagination-bar">
        <div class="pagination-summary">{{ paginationSummary }}</div>
        <ElPagination
          background
          layout="prev, pager, next"
          :current-page="pagination.current"
          :page-size="pagination.size"
          :total="pagination.total"
          @current-change="handleCurrentChange"
        />
      </div>
    </ElCard>

    <ElDialog
      v-model="formDialogVisible"
      :title="
        formMode === 'detail' ? 'Chi tiết lịch hẹn' : isEdit ? 'Sửa lịch hẹn' : 'Tạo lịch hẹn'
      "
      width="640px"
      class="premium-dialog resp-dialog"
      align-center
      append-to-body
      destroy-on-close
    >
      <ElForm
        :model="form"
        label-position="top"
        class="appointment-form"
        :disabled="formMode === 'detail' || submitting"
      >
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
          <ElFormItem required class="!mb-3">
            <template #label>
              <span class="text-xs font-semibold">Họ tên</span>
            </template>
            <ElInput v-model="form.fullName" placeholder="Nhập họ tên khách hàng" />
          </ElFormItem>

          <ElFormItem required class="!mb-3">
            <template #label>
              <span class="text-xs font-semibold">Số điện thoại</span>
            </template>
            <ElInput v-model="form.phone" placeholder="Nhập SĐT" />
          </ElFormItem>

          <ElFormItem class="!mb-3">
            <template #label>
              <span class="text-xs font-semibold">Email</span>
            </template>
            <ElInput v-model="form.email" placeholder="Nhập email (tuỳ chọn)" />
          </ElFormItem>

          <ElFormItem class="!mb-3">
            <template #label>
              <span class="text-xs font-semibold">Loại dịch vụ</span>
            </template>
            <ElSelect
              v-model="form.serviceType"
              placeholder="Chọn loại dịch vụ"
              class="!w-full"
              clearable
            >
              <ElOption label="Sửa chữa" value="RepairService" />
              <ElOption label="Bảo hành" value="WarrantyService" />
            </ElSelect>
          </ElFormItem>

          <ElFormItem class="!mb-3">
            <template #label>
              <span class="text-xs font-semibold">Ngày hẹn</span>
            </template>
            <ElDatePicker
              v-model="form.preferredDate"
              type="date"
              placeholder="Chọn ngày"
              class="!w-full"
              value-format="YYYY-MM-DD"
            />
          </ElFormItem>

          <ElFormItem class="!mb-3">
            <template #label>
              <span class="text-xs font-semibold">Khung giờ</span>
            </template>
            <ElInput v-model="form.preferredTimeSlot" placeholder="VD: 08:00 - 10:00" />
          </ElFormItem>

          <ElFormItem class="md:col-span-2 !mb-3">
            <template #label>
              <span class="text-xs font-semibold">Vị trí đặt lịch</span>
            </template>
            <ElInput v-model="form.showroom" placeholder="Xưởng / chi nhánh" />
          </ElFormItem>

          <ElFormItem class="md:col-span-2 !mb-0">
            <template #label>
              <span class="text-xs font-semibold">Ghi chú</span>
            </template>
            <ElInput v-model="form.notes" placeholder="Ghi chú thêm" type="textarea" :rows="3" />
          </ElFormItem>
        </div>
      </ElForm>

      <template #footer>
        <div
          class="flex justify-end gap-2.5 pt-3 border-t border-[var(--el-border-color-lighter)]"
        >
          <ElButton @click="formDialogVisible = false" :disabled="submitting"> Đóng </ElButton>
          <ElButton
            v-if="formMode !== 'detail'"
            type="primary"
            :loading="submitting"
            @click="submitForm"
            class="px-6"
          >
            {{ isEdit ? 'Cập nhật' : 'Tạo' }}
          </ElButton>
        </div>
      </template>
    </ElDialog>

    <ElDialog
      v-model="confirmDialogVisible"
      title="Xác nhận lịch hẹn"
      width="420px"
      class="premium-dialog resp-dialog"
      align-center
      append-to-body
      destroy-on-close
    >
      <p class="text-sm text-slate-600 mb-4">
        Xác nhận khách hàng
        <span class="font-semibold">{{ confirmRow.fullName }}</span> sẽ đến đúng hẹn?
      </p>
      <ElForm label-width="100px">
        <ElFormItem label="Thời gian đến">
          <ElDatePicker
            v-model="confirmForm.appointmentAt"
            type="datetime"
            placeholder="Chọn thời gian (tuỳ chọn)"
            class="w-full"
          />
        </ElFormItem>
      </ElForm>

      <template #footer>
        <div class="flex justify-end gap-3">
          <ElButton @click="confirmDialogVisible = false" :disabled="submitting"> Đóng </ElButton>
          <ElButton type="success" :loading="submitting" @click="submitConfirm">
            Xác nhận
          </ElButton>
        </div>
      </template>
    </ElDialog>

    <ElDialog
      v-model="cancelDialogVisible"
      title="Hủy lịch hẹn"
      width="420px"
      class="premium-dialog resp-dialog"
      align-center
      append-to-body
      destroy-on-close
    >
      <p class="text-sm text-slate-600 mb-4">Lý do hủy lịch (khách không đến / no-show):</p>
      <ElInput
        v-model="cancelForm.cancelReason"
        placeholder="Nhập lý do hủy"
        type="textarea"
        :rows="3"
      />

      <template #footer>
        <div class="flex justify-end gap-3">
          <ElButton @click="cancelDialogVisible = false" :disabled="submitting"> Đóng </ElButton>
          <ElButton type="danger" :loading="submitting" @click="submitCancel"> Hủy lịch </ElButton>
        </div>
      </template>
    </ElDialog>
  </div>
</template>

<style scoped>
.art-table-card :deep(.el-table__body-wrapper) {
  overflow-y: auto !important;
}
</style>
