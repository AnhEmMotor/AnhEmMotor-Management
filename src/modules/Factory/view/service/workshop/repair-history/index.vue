<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Refresh, Search, View } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import type { RepairOrder } from '@/api/sales';
import { RepairOrderApi } from '@/api/sales';

defineOptions({ name: 'CustomerWorkshopIndex' });

const router = useRouter();
const loading = ref(false);
const repairOrders = ref<RepairOrder[]>([]);
const totalCount = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const allValidItems = ref<any[]>([]);
const searchQuery = ref('');
const statusFilter = ref('');
const serviceTypeFilter = ref('');

const paginationSummary = computed(() => {
  const total = totalCount.value || 0;
  if (total === 0) return 'Hiển thị 0 tới 0 của 0 dữ liệu';
  const start = (currentPage.value - 1) * pageSize.value + 1;
  const end = Math.min(currentPage.value * pageSize.value, total);
  return `Hiển thị ${start} tới ${end} của ${total} dữ liệu`;
});

const loadData = async () => {
  loading.value = true;
  try {
    const res = await RepairOrderApi.getList({
      current: 1,
      size: 200,
      Sorts: 'createdAt desc',
    });
    const rawItems = res.items || [];

    allValidItems.value = rawItems.map((item: any) => {
      let calcStatus = 'InProgress';
      if (item.status) calcStatus = item.status;
      else if (!item.technicianId && !item.technicianName) calcStatus = 'Pending';
      else if (item.totalCost > 0) calcStatus = 'Completed';

      return {
        ...item,
        status: calcStatus,
        customerName: item.customerName || 'Khách vãng lai',
        customerPhone: item.customerPhone || '—',
      };
    });

    applyLocalFilterAndPagination();
  } catch (err: any) {
    allValidItems.value = [];
    repairOrders.value = [];
    totalCount.value = 0;
    ElMessage.error(err.message || 'Lỗi khi tải danh sách phiếu sửa chữa');
  } finally {
    loading.value = false;
  }
};

const applyLocalFilterAndPagination = () => {
  let filtered = allValidItems.value || [];

  if (statusFilter.value) {
    filtered = filtered.filter((x: any) => x.status === statusFilter.value);
  }

  if (serviceTypeFilter.value) {
    filtered = filtered.filter((x: any) => x.serviceType === serviceTypeFilter.value);
  }

  if (searchQuery.value) {
    const q = searchQuery.value.trim().toLowerCase();
    filtered = filtered.filter((x: any) => {
      const name = (x.customerName || '').toLowerCase();
      const phone = (x.customerPhone || '').toLowerCase();
      const plate = (x.licensePlate || x.vehicleInfo || '').toLowerCase();
      return name.includes(q) || phone.includes(q) || plate.includes(q);
    });
  }

  totalCount.value = filtered.length;

  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  repairOrders.value = filtered.slice(start, end);
};

onMounted(() => {
  loadData();
});

let searchTimeout: any = null;
const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    applyLocalFilterAndPagination();
  }, 300);
};

const handleFilterChange = () => {
  currentPage.value = 1;
  applyLocalFilterAndPagination();
};

const handleReset = () => {
  searchQuery.value = '';
  statusFilter.value = '';
  serviceTypeFilter.value = '';
  currentPage.value = 1;
  loadData();
};

const handleSizeChange = (val: number) => {
  pageSize.value = val;
  currentPage.value = 1;
  applyLocalFilterAndPagination();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  applyLocalFilterAndPagination();
};

const goToCreate = () => {
  router.push('/factory/workshop/repair-history/create');
};

const goToDetail = (id: number) => {
  router.push(`/factory/workshop/repair-history/repair/${id}`);
};

const formatCurrency = (val: number) => {
  if (!val) return '0 ₫';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(val);
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getStatusTagType = (
  status: string
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  switch (status) {
    case 'Pending':
      return 'info';
    case 'InProgress':
      return 'primary';
    case 'QcPending':
      return 'warning';
    case 'Completed':
      return 'success';
    case 'Cancelled':
      return 'danger';
    default:
      return 'info';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'Pending':
      return 'Chờ tiếp nhận';
    case 'InProgress':
      return 'Đang sửa chữa';
    case 'QcPending':
      return 'Chờ kiểm định';
    case 'Completed':
      return 'Đã hoàn thành';
    case 'Cancelled':
      return 'Đã hủy';
    default:
      return status;
  }
};
</script>

<template>
  <div class="resp-page">
    <ElCard shadow="never" class="standard-list-card">
      <div class="filter-bar">
        <div class="filter-bar__left">
          <div class="filter-field">
            <span class="filter-field__label">Trạng thái</span>
            <ElSelect
              v-model="statusFilter"
              placeholder="Tất cả trạng thái"
              clearable
              class="filter-field__control"
              @change="handleFilterChange"
            >
              <ElOption label="Chờ phân công" value="Pending" />
              <ElOption label="Đang sửa chữa" value="InProgress" />
              <ElOption label="Chờ kiểm định" value="QcPending" />
              <ElOption label="Đã hoàn thành" value="Completed" />
              <ElOption label="Đã hủy" value="Cancelled" />
            </ElSelect>
          </div>

          <div class="filter-field">
            <span class="filter-field__label">Dịch vụ</span>
            <ElSelect
              v-model="serviceTypeFilter"
              placeholder="Tất cả dịch vụ"
              clearable
              class="filter-field__control"
              @change="handleFilterChange"
            >
              <ElOption label="Sửa chữa" value="Sửa chữa" />
              <ElOption label="Bảo hành" value="Bảo hành" />
            </ElSelect>
          </div>
        </div>

        <div class="filter-bar__right">
          <ElButton :icon="Refresh" plain type="primary" :loading="loading" @click="handleReset">
            Tải lại
          </ElButton>
          <ElButton type="primary" :icon="Plus" @click="goToCreate">Tạo phiếu</ElButton>
        </div>
      </div>

      <div class="table-toolbar">
        <div class="table-toolbar__size">
          <span>Hiển thị</span>
          <ElSelect
            :model-value="pageSize"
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
            placeholder="Tên khách, SĐT hoặc biển số..."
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

      <ElTable v-loading="loading" :data="repairOrders" border stripe class="w-full" row-key="id">
        <ElTableColumn label="Thao tác" width="115" align="center">
          <template #default="{ row }">
            <div class="table-actions">
              <ElButton
                plain
                type="primary"
                size="small"
                class="action-badge"
                :icon="View"
                @click="goToDetail(row.id)"
              >
                Chi tiết
              </ElButton>
            </div>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Mã phiếu" min-width="140">
          <template #default="{ row }">
            <button
              type="button"
              class="code-highlight bg-transparent border-0 p-0 cursor-pointer hover:underline text-left"
              @click="goToDetail(row.id)"
            >
              RO-{{ String(row.id).padStart(5, '0') }}
            </button>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="customerName" label="Khách hàng" min-width="170" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-standard font-medium">{{ row.customerName }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="customerPhone" label="SĐT" min-width="130">
          <template #default="{ row }">
            <span class="cell-standard">{{ row.customerPhone }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="vehicleInfo" label="Xe máy" min-width="165" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-standard">{{ row.vehicleInfo || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="serviceType" label="Dịch vụ" min-width="125" align="center">
          <template #default="{ row }">
            <ElTag
              v-if="row.serviceType"
              :type="row.serviceType === 'Bảo hành' ? 'warning' : 'info'"
              effect="light"
            >
              {{ row.serviceType }}
            </ElTag>
            <span v-else class="cell-standard">—</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="technicianName" label="Kỹ thuật viên" min-width="155">
          <template #default="{ row }">
            <span class="cell-standard">{{ row.technicianName || 'Chưa phân công' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="mileage" label="Km" width="105" align="right">
          <template #default="{ row }">
            <span class="cell-standard">
              {{ row.mileage != null ? Number(row.mileage).toLocaleString('vi-VN') : '—' }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn label="Chi phí" min-width="140" align="right">
          <template #default="{ row }">
            <span class="cell-standard font-semibold">
              {{ formatCurrency(row.voucherFinalTotal || row.totalCost || 0) }}
            </span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="status" label="Trạng thái" min-width="155" align="center">
          <template #default="{ row }">
            <ElTag :type="getStatusTagType(row.status)" effect="light">
              {{ getStatusText(row.status) }}
            </ElTag>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="createdAt" label="Ngày tạo" min-width="155" align="center">
          <template #default="{ row }">
            <span class="cell-standard">{{ formatDate(row.createdAt) }}</span>
          </template>
        </ElTableColumn>
      </ElTable>

      <div class="pagination-bar">
        <div class="pagination-summary">{{ paginationSummary }}</div>
        <ElPagination
          background
          layout="prev, pager, next"
          :current-page="currentPage"
          :page-size="pageSize"
          :total="totalCount"
          @current-change="handleCurrentChange"
        />
      </div>
    </ElCard>
  </div>
</template>
