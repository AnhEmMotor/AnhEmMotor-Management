<script setup lang="ts">
import dayjs from 'dayjs';
import { Permissions } from '@/domain/constants/permissions';
import { computed, ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Refresh, Plus, Delete as TrashBin, Search, View, Edit } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import { RepairOrderApi, type RepairOrder } from '@/api/sales';
import { VehicleApi } from '@/api/vehicle/vehicle.api';

import { EmployeeApi, type EmployeeResponse } from '@/api/operations/employee.api';
import { VoucherApi } from '@/api/voucher.api';
import type { VoucherItem } from '@/domain/voucher/voucher.types';

defineOptions({ name: 'ServiceWorkshopRepairOrders' });

const loading = ref(false);
const tableRef = ref();

const pagination = ref<any>({ current: 1, size: 10, total: 0 });

const allValidItems = ref<any[]>([]);
const data = ref<RepairOrder[]>([]);

const searchParams = ref<any>({
  licensePlate: '',
  customerPhone: '',
  status: '',
  quickSearch: '',
});

const paginationSummary = computed(() => {
  const total = pagination.value.total || 0;
  if (total === 0) return 'Hiển thị 0 tới 0 của 0 dữ liệu';
  const start = (pagination.value.current - 1) * pagination.value.size + 1;
  const end = Math.min(pagination.value.current * pagination.value.size, total);
  return `Hiển thị ${start} tới ${end} của ${total} dữ liệu`;
});

const handleRowCommand = (command: string, row: RepairOrder) => {
  if (command === 'detail' || command === 'edit') {
    openDetail(row);
  }
};

const refreshData = async () => {
  await fetchData();
};

const applyLocalFilterAndPagination = () => {
  let filtered = allValidItems.value;

  if (searchParams.value.licensePlate) {
    const term = searchParams.value.licensePlate.toLowerCase();
    filtered = filtered.filter((x) => (x.vehicleInfo || '').toLowerCase().includes(term));
  }
  if (searchParams.value.customerPhone) {
    const term = searchParams.value.customerPhone.toLowerCase();
    filtered = filtered.filter((x) => (x.customerPhone || '').toLowerCase().includes(term));
  }
  if (searchParams.value.status) {
    filtered = filtered.filter((x) => x.status === searchParams.value.status);
  }
  if (searchParams.value.quickSearch) {
    const q = searchParams.value.quickSearch.trim().toLowerCase();
    filtered = filtered.filter((x) =>
      [x.maintenanceNumber, x.customerName, x.customerPhone, x.vehicleInfo]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }

  pagination.value.total = filtered.length;

  const start = (pagination.value.current - 1) * pagination.value.size;
  const end = start + pagination.value.size;
  data.value = filtered.slice(start, end);
};

const handleReset = () => {
  searchParams.value = {
    licensePlate: '',
    customerPhone: '',
    status: '',
    quickSearch: '',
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

const fetchData = async () => {
  loading.value = true;
  try {
    const res = await RepairOrderApi.getList({ Page: 1, PageSize: 5000 });
    const rawItems = res.items || [];

    const validItems = rawItems.filter(
      (item: any) => item.customerName && item.customerPhone && item.customerName !== 'Khách lẻ'
    );

    allValidItems.value = validItems.map((item: any) => {
      let calcStatus = item.status || 'Pending';
      return {
        ...item,
        status: calcStatus,
      };
    });

    applyLocalFilterAndPagination();
  } catch (err: any) {
    allValidItems.value = [];
    data.value = [];
    pagination.value.total = 0;
    ElMessage.error(err?.message || 'Không thể tải danh sách phiếu sửa chữa');
  } finally {
    loading.value = false;
  }
};

const counts = computed(() => {
  const safe = allValidItems.value || [];
  const byStatus = safe.reduce(
    (acc: any, x: any) => {
      const s = x.status;
      if (s === 'Pending') acc.pending++;
      else if (s === 'InProgress') acc.inProgress++;
      else if (s === 'QcPending') acc.qcPending++;
      else if (s === 'Completed') acc.completed++;
      return acc;
    },
    { pending: 0, inProgress: 0, qcPending: 0, completed: 0 }
  );
  return byStatus;
});

const availableTechnicians = computed(() => {
  // Những kỹ thuật viên có ít nhất 1 phiếu đã hoàn thành tại trang sửa chữa
  const completedTechIds = new Set(
    allValidItems.value
      .filter((x: any) => x.status === 'Completed' && x.technicianId)
      .map((x: any) => Number(x.technicianId))
  );

  // Trạng thái phiếu gần nhất của từng kỹ thuật viên
  const latestStatusByTechId = new Map<number, string>();
  const sortedByRecent = [...allValidItems.value].sort(
    (a: any, b: any) => (b.id || 0) - (a.id || 0)
  );
  for (const item of sortedByRecent) {
    const tId = Number(item.technicianId);
    if (tId && !latestStatusByTechId.has(tId)) {
      latestStatusByTechId.set(tId, item.status);
    }
  }

  return technicians.value.filter((t) => {
    const techId = Number(t.id);
    // 1. Kỹ thuật viên có phiếu đã hoàn thành
    if (completedTechIds.has(techId)) return true;

    // 2. Phiếu gần nhất đã hoàn thành hoặc đã hủy (thợ đã xong việc)
    const latestStatus = latestStatusByTechId.get(techId);
    if (latestStatus === 'Completed' || latestStatus === 'Cancelled') return true;

    // 3. Kỹ thuật viên chưa nhận phiếu nào (sẵn sàng nhận việc)
    if (!latestStatus) return true;

    return false;
  });
});

const getTechTagLabel = (techId: number) => {
  const hasCompleted = allValidItems.value.some(
    (x: any) => Number(x.technicianId) === techId && x.status === 'Completed'
  );
  if (hasCompleted) return 'Đã hoàn thành phiếu';
  return 'Sẵn sàng nhận việc';
};

const statusTagType = (status: string) => {
  switch (status) {
    case 'Completed':
      return 'success';
    case 'Cancelled':
      return 'danger';
    case 'InProgress':
      return 'warning';
    case 'QcPending':
      return 'info';
    default:
      return 'primary';
  }
};

const getTechnicianName = (id: number) => {
  const tech = technicians.value.find((t) => t.id === id);
  return tech ? tech.fullName : `ID: ${id}`;
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    Pending: 'Chờ xử lý',
    InProgress: 'Đang sửa chữa',
    QcPending: 'Chờ nghiệm thu',
    Completed: 'Đã hoàn thành',
    Cancelled: 'Đã hủy',
  };
  return map[status] || status;
};

const router = useRouter();

const openDetail = (row: RepairOrder) => {
  router.push(`/factory/workshop/repair/${row.id}`);
};

const createDialogVisible = ref(false);
const submitting = ref(false);
const isLookingUpVin = ref(false);
const vinFoundInSystem = ref(false);
const createForm = ref({
  customerPhone: '',
  customerName: '',
  mileage: 0,
  description: '',
  voucherCode: '',
  isLaborFree: false,

  isNewCustomer: true,
  vinNumber: '',
  licensePlate: '',
  vehicleProductName: '',
  vehicleCategory: '',
  vehicleName: '',
  vehicleColor: '',

  technicianId: undefined as number | undefined,

  vehicleId: undefined as number | undefined,
});

const openCreateDialog = () => {
  createDialogVisible.value = true;
  vinFoundInSystem.value = false;
  void fetchTechnicians();
  void fetchData();
  createForm.value = {
    customerPhone: '',
    customerName: '',
    mileage: 0,
    description: '',
    voucherCode: '',
    isLaborFree: false,

    isNewCustomer: true,
    vinNumber: '',
    licensePlate: '',
    vehicleProductName: '',
    vehicleCategory: '',
    vehicleName: '',
    vehicleColor: '',
    technicianId: undefined,
    vehicleId: undefined,
  };
};

const handleCustomerPhoneBlur = async () => {
  const phone = createForm.value.customerPhone?.trim();
  if (!phone) return;
  try {
    const res = await VehicleApi.getPortfolio({
      query: phone,
      queryType: 'phone',
      page: 1,
      pageSize: 10,
    });
    const vehicle = res?.vehicle;
    if (vehicle && vehicle.fullName) {
      createForm.value.isNewCustomer = false;
      createForm.value.customerName = vehicle.fullName;
      createForm.value.vinNumber = vehicle.vinNumber || '';
      createForm.value.licensePlate = vehicle.licensePlate || '';
      createForm.value.vehicleName = vehicle.variantName || '';
      createForm.value.vehicleColor = vehicle.colorName || '';
      createForm.value.vehicleId = vehicle.id;
    } else {
      createForm.value.isNewCustomer = true;
      createForm.value.vehicleId = undefined;
      vinFoundInSystem.value = false;
    }
  } catch (e) {
    createForm.value.isNewCustomer = true;
    vinFoundInSystem.value = false;
  }
};

const handleVinLookup = async () => {
  const vin = createForm.value.vinNumber?.trim();
  if (!vin || vin.length < 5) return;
  isLookingUpVin.value = true;
  vinFoundInSystem.value = false;
  try {
    const res = await VehicleApi.getPortfolio({
      query: vin,
      queryType: 'vin',
      page: 1,
      pageSize: 1,
    });
    const vehicle = res?.vehicle;
    if (vehicle) {
      createForm.value.licensePlate = vehicle.licensePlate || createForm.value.licensePlate;
      createForm.value.vehicleProductName =
        vehicle.productName || createForm.value.vehicleProductName;
      createForm.value.vehicleCategory = vehicle.categoryName || createForm.value.vehicleCategory;
      createForm.value.vehicleName =
        vehicle.variantName || vehicle.productName || createForm.value.vehicleName;
      createForm.value.vehicleColor = vehicle.colorName || createForm.value.vehicleColor;
      createForm.value.vehicleId = vehicle.id;
      if (vehicle.fullName && !createForm.value.customerName) {
        createForm.value.customerName = vehicle.fullName;
      }
      if (vehicle.phoneNumber && !createForm.value.customerPhone) {
        createForm.value.customerPhone = vehicle.phoneNumber;
      }
      vinFoundInSystem.value = true;
    }
  } catch {
  } finally {
    isLookingUpVin.value = false;
  }
};

const submitCreate = async () => {
  submitting.value = true;
  try {
    const payload = {
      vehicleId: createForm.value.isNewCustomer ? undefined : createForm.value.vehicleId,
      customerPhone: createForm.value.customerPhone,
      customerName: createForm.value.customerName,
      mileage: createForm.value.mileage,
      description: createForm.value.description,
      voucherCode: createForm.value.voucherCode,
      isLaborFree: createForm.value.isLaborFree,

      vinNumber: createForm.value.isNewCustomer ? createForm.value.vinNumber : undefined,
      licensePlate: createForm.value.isNewCustomer ? createForm.value.licensePlate : undefined,
      vehicleName: createForm.value.isNewCustomer ? createForm.value.vehicleName : undefined,
      vehicleColor: createForm.value.isNewCustomer ? createForm.value.vehicleColor : undefined,
      technicianId: createForm.value.technicianId,
    };

    await RepairOrderApi.create(payload as any);

    ElMessage.success('Tạo phiếu thành công');
    createDialogVisible.value = false;
    await refreshData();
  } catch (err: any) {
    ElMessage.error(err?.message || 'Tạo phiếu thất bại');
  } finally {
    submitting.value = false;
  }
};

const assignDialogVisible = ref(false);
const assignForm = ref({ repairOrderId: 0, technicianId: 1 });
const technicians = ref<EmployeeResponse[]>([]);

const availableVouchers = ref<VoucherItem[]>([]);

const fetchVouchers = async () => {
  try {
    const res = await VoucherApi.getList({
      current: 1,
      size: 100,
      Filters: 'IsActive==true',
    });
    availableVouchers.value = res.items || [];
  } catch (err) {
    console.error('Không thể tải danh sách voucher:', err);
  }
};

const formatCurrency = (value?: number): string => {
  if (value == null) return '0 đ';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(value);
};

const fetchTechnicians = async () => {
  try {
    const list = await EmployeeApi.getList();
    const filtered = list.filter(
      (e) =>
        e.jobTitle?.toLowerCase().includes('technician') ||
        e.jobTitle?.toLowerCase().includes('kỹ thuật') ||
        e.jobTitle?.toLowerCase().includes('thợ') ||
        e.jobTitle?.toLowerCase().includes('tech')
    );
    technicians.value = filtered.length > 0 ? filtered : list;
  } catch (err) {
    ElMessage.error('Không thể tải danh sách kỹ thuật viên');
  }
};

const openAssignTechnician = async (row: RepairOrder) => {
  assignForm.value = {
    repairOrderId: row.id,
    technicianId: (row as any).technicianId || 1,
  };
  assignDialogVisible.value = true;
  await fetchTechnicians();
  if (technicians.value.length > 0 && !assignForm.value.technicianId) {
    assignForm.value.technicianId = technicians.value[0].id;
  }
};

const submitAssign = async () => {
  submitting.value = true;
  try {
    await RepairOrderApi.assignTechnician(assignForm.value as any);
    ElMessage.success('Phân công kỹ thuật thành công');
    assignDialogVisible.value = false;
    await refreshData();
  } catch (err: any) {
    ElMessage.error(err?.message || 'Phân công thất bại');
  } finally {
    submitting.value = false;
  }
};

const route = useRoute();
onMounted(async () => {
  await fetchTechnicians();
  await fetchVouchers();
  if (route.query.action === 'create' && route.query.phone) {
    createDialogVisible.value = true;
    createForm.value.customerPhone = route.query.phone as string;
    await handleCustomerPhoneBlur();
  }
});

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
              <ElOption label="Chờ xử lý" value="Pending" />
              <ElOption label="Đang sửa chữa" value="InProgress" />
              <ElOption label="Chờ nghiệm thu" value="QcPending" />
              <ElOption label="Đã hoàn thành" value="Completed" />
              <ElOption label="Đã hủy" value="Cancelled" />
            </ElSelect>
          </div>

          <div class="filter-field">
            <span class="filter-field__label">VIN / Biển số</span>
            <ElInput
              v-model="searchParams.licensePlate"
              placeholder="Nhập VIN/biển số..."
              clearable
              class="filter-field__control"
              @input="applyLocalFilterAndPagination"
            />
          </div>

          <div class="filter-field">
            <span class="filter-field__label">SĐT</span>
            <ElInput
              v-model="searchParams.customerPhone"
              placeholder="Nhập SĐT..."
              clearable
              class="filter-field__control"
              @input="applyLocalFilterAndPagination"
            />
          </div>
        </div>

        <div class="filter-bar__right">
          <ElButton :icon="Refresh" plain type="primary" :loading="loading" @click="handleReset">
            Tải lại
          </ElButton>
          <ElButton type="primary" :icon="Plus" :loading="loading" @click="openCreateDialog">
            Tạo phiếu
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
            v-model="searchParams.quickSearch"
            placeholder="Mã phiếu, khách hàng, SĐT, biển số..."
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

      <ElTable
        ref="tableRef"
        v-loading="loading"
        :data="data"
        border
        stripe
        class="w-full"
        row-key="id"
      >
        <ElTableColumn label="Thao tác" width="130" align="center">
          <template #default="{ row }">
            <ElDropdown
              trigger="click"
              @command="(cmd: string) => handleRowCommand(cmd, row as RepairOrder)"
            >
              <ElButton size="small" plain>
                Hành động
                <ArtSvgIcon icon="ri:arrow-down-s-line" class="ml-1" />
              </ElButton>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem command="detail">
                    <ElIcon><View /></ElIcon>
                    Chi tiết phiếu
                  </ElDropdownItem>
                  <ElDropdownItem
                    v-auth="Permissions.Factory.RepairOrderManagement.View"
                    command="edit"
                  >
                    <ElIcon><Edit /></ElIcon>
                    Chỉnh sửa phiếu
                  </ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="maintenanceNumber" label="Mã phiếu" min-width="160">
          <template #default="{ row }">
            <button
              type="button"
              class="code-highlight bg-transparent border-0 p-0 cursor-pointer hover:underline text-left"
              @click="openDetail(row as RepairOrder)"
            >
              {{ row.maintenanceNumber || `RO-${row.id}` }}
            </button>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="customerName" label="Khách hàng" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-standard font-medium">{{ row.customerName || 'Khách lẻ' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="customerPhone" label="SĐT" min-width="130">
          <template #default="{ row }">
            <span class="cell-standard">{{ row.customerPhone || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="vehicleInfo" label="Xe (Biển số)" min-width="175" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-standard">{{ row.vehicleInfo || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="technicianName" label="Kỹ thuật viên" min-width="155">
          <template #default="{ row }">
            <span class="cell-standard">
              {{
                row.technicianName ||
                (row.technicianId ? getTechnicianName(row.technicianId) : 'Chưa phân công')
              }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="mileage" label="Km" width="105" align="right">
          <template #default="{ row }">
            <span class="cell-standard">
              {{ row.mileage != null ? Number(row.mileage).toLocaleString('vi-VN') : '—' }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="totalCost" label="Tạm tính" width="135" align="right">
          <template #default="{ row }">
            <span class="cell-standard">
              {{ row.totalCost ? new Intl.NumberFormat('vi-VN').format(row.totalCost) + ' ₫' : '0 ₫' }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="voucherDiscount" label="Giảm giá" width="125" align="right">
          <template #default="{ row }">
            <span class="cell-standard">
              {{
                row.voucherDiscount && row.voucherDiscount > 0
                  ? new Intl.NumberFormat('vi-VN').format(row.voucherDiscount) + ' ₫'
                  : '—'
              }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="voucherFinalTotal" label="Tổng tiền" width="140" align="right">
          <template #default="{ row }">
            <span class="cell-standard font-semibold">
              {{
                row.voucherFinalTotal
                  ? new Intl.NumberFormat('vi-VN').format(row.voucherFinalTotal) + ' ₫'
                  : row.totalCost
                    ? new Intl.NumberFormat('vi-VN').format(row.totalCost) + ' ₫'
                    : '0 ₫'
              }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="status" label="Trạng thái" min-width="145" align="center">
          <template #default="{ row }">
            <ElTag :type="statusTagType(row.status)" effect="light">
              {{ getStatusText(row.status) }}
            </ElTag>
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
      v-model="createDialogVisible"
      title="Tạo phiếu sửa chữa"
      width="720px"
      class="premium-dialog"
      align-center
      append-to-body
      destroy-on-close
    >
      <ElForm :model="createForm" label-width="140px" class="space-y-4" :disabled="submitting">
        <div class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Số điện thoại <span class="text-red-500">*</span>
            </label>
            <ElInput
              v-model="createForm.customerPhone"
              placeholder="Nhập SĐT"
              @blur="handleCustomerPhoneBlur"
            />
          </div>

          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Tên khách
            </label>
            <ElInput
              v-model="createForm.customerName"
              placeholder="Tự điền nếu SĐT đã có"
              :disabled="!createForm.isNewCustomer"
            />
          </div>
        </div>

        <div
          v-if="createForm.isNewCustomer"
          class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3"
        >
          Khách chưa có hồ sơ. Vui lòng nhập đầy đủ thông tin khách và xe.
        </div>

        <div class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              VIN / Số khung xe máy
              <span class="text-red-500" v-if="createForm.isNewCustomer">*</span>
            </label>
            <ElInput
              v-model="createForm.vinNumber"
              placeholder="Ví dụ: RL..."
              :loading="isLookingUpVin"
              @blur="handleVinLookup"
              @keyup.enter="handleVinLookup"
            />
            <div
              v-if="vinFoundInSystem"
              class="mt-1 text-xs text-green-600 flex items-center gap-1"
            >
              <el-icon><CircleCheck /></el-icon>
              Đã tìm thấy trong hệ thống — tự điền thông tin xe
            </div>
          </div>

          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Biển số xe
              <span class="text-red-500" v-if="createForm.isNewCustomer">*</span>
            </label>
            <ElInput
              v-model="createForm.licensePlate"
              placeholder="Ví dụ: 51A-123.45"
              :disabled="!createForm.isNewCustomer"
            />
          </div>
        </div>

        <div class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Tên xe (Dòng sản phẩm)
            </label>
            <ElInput v-model="createForm.vehicleProductName" placeholder="Ví dụ: Honda Winner X" />
          </div>

          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Loại xe (Danh mục)
            </label>
            <ElInput v-model="createForm.vehicleCategory" placeholder="Ví dụ: Xe số, Xe ga..." />
          </div>
        </div>

        <div class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Tên xe / Phiên bản
              <span class="text-red-500" v-if="createForm.isNewCustomer">*</span>
            </label>
            <ElInput
              v-model="createForm.vehicleName"
              placeholder="Ví dụ: Winner X 2024"
              :disabled="!createForm.isNewCustomer"
            />
          </div>

          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Màu sắc
              <span class="text-red-500" v-if="createForm.isNewCustomer">*</span>
            </label>
            <ElInput
              v-model="createForm.vehicleColor"
              placeholder="Ví dụ: Đỏ"
              :disabled="!createForm.isNewCustomer"
            />
          </div>
        </div>

        <div class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Thợ kỹ thuật
            </label>
            <ElSelect
              v-model="createForm.technicianId"
              placeholder="Chọn kỹ thuật viên (tùy chọn)"
              class="w-full"
              clearable
              filterable
            >
              <ElOption
                v-for="emp in availableTechnicians"
                :key="emp.id"
                :label="emp.fullName + ' (' + emp.jobTitle + ')'"
                :value="emp.id"
              >
                <div class="flex items-center justify-between w-full">
                  <span>
                    <strong>{{ emp.fullName }}</strong>
                    <span class="text-xs text-gray-500 ml-1.5">({{ emp.jobTitle }})</span>
                  </span>
                  <ElTag size="small" type="success" effect="light" class="font-normal text-xs">
                    {{ getTechTagLabel(emp.id) }}
                  </ElTag>
                </div>
              </ElOption>
              <template v-if="availableTechnicians.length === 0" #empty>
                <div class="text-center py-3 text-slate-400 text-sm">
                  Chưa có kỹ thuật viên hoàn thành phiếu hoặc sẵn sàng nhận việc
                </div>
              </template>
            </ElSelect>
          </div>

          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Mileage (km) <span class="text-red-500">*</span>
            </label>
            <ElInputNumber v-model="createForm.mileage" :min="0" class="w-full" placeholder="0" />
          </div>
        </div>
        <div class="mt-4">
          <ElCheckbox v-model="createForm.isLaborFree" class="font-semibold! text-amber-700!">
            Miễn phí công thợ (0đ) - Hỗ trợ khách hàng từ chối bảo hành
          </ElCheckbox>
        </div>

        <div v-if="false" class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
            >
              Mã giảm giá
            </label>
            <ElSelect
              v-model="createForm.voucherCode"
              placeholder="Chọn mã giảm giá (nếu có)"
              class="w-full"
              clearable
              filterable
            >
              <ElOption
                v-for="v in availableVouchers"
                :key="v.id"
                :label="`${v.code} - ${v.name}`"
                :value="v.code"
              >
                <div class="flex flex-col py-1 h-auto leading-tight">
                  <span class="text-sm font-bold text-slate-800">{{ v.code }} - {{ v.name }}</span>
                  <span class="text-xs text-slate-500" v-if="v.minOrderValue > 0">
                    Đơn tối thiểu: {{ formatCurrency(v.minOrderValue) }}
                  </span>
                </div>
              </ElOption>
            </ElSelect>
          </div>
          <div></div>
        </div>

        <div class="mt-4">
          <label
            class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
          >
            Mô tả tình trạng (Ghi chú)
          </label>
          <ElInput
            v-model="createForm.description"
            type="textarea"
            :rows="3"
            placeholder="Ví dụ: thay nhớt, mòn phanh..."
          />
        </div>
      </ElForm>

      <template #footer>
        <div class="flex justify-end gap-3 mt-2">
          <ElButton @click="createDialogVisible = false" :disabled="submitting">Đóng</ElButton>
          <ElButton type="primary" :loading="submitting" @click="submitCreate" class="px-8"
            >Tạo</ElButton
          >
        </div>
      </template>
    </ElDialog>

    <ElDialog
      v-model="assignDialogVisible"
      title="Phân công kỹ thuật"
      width="620px"
      class="premium-dialog"
      align-center
      append-to-body
      destroy-on-close
    >
      <ElForm :model="assignForm" label-width="140px" class="space-y-4" :disabled="submitting">
        <div>
          <label
            class="el-form-item__label text-xs! font-semibold! text-gray-700! h-auto! leading-none! pb-1.5! mb-0! block"
          >
            Kỹ thuật viên <span class="text-red-500">*</span>
          </label>
          <ElSelect
            v-model="assignForm.technicianId"
            placeholder="Chọn kỹ thuật viên"
            class="w-full"
            clearable
            filterable
          >
            <ElOption
              v-for="emp in technicians"
              :key="emp.id"
              :label="emp.fullName + ' (' + emp.jobTitle + ')'"
              :value="emp.id"
            />
          </ElSelect>
        </div>

        <div class="text-sm text-slate-500">
          RepairOrder:
          <span class="font-medium">#{{ assignForm.repairOrderId }}</span>
        </div>
      </ElForm>

      <template #footer>
        <div class="flex justify-end gap-3 mt-2">
          <ElButton @click="assignDialogVisible = false" :disabled="submitting">Đóng</ElButton>
          <ElButton type="primary" :loading="submitting" @click="submitAssign" class="px-8"
            >Xác nhận</ElButton
          >
        </div>
      </template>
    </ElDialog>
  </div>
</template>
