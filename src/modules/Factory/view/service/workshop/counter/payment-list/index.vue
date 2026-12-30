<script setup lang="ts">
import { escapeHtml } from '@/common/utils/html';
import { computed, onMounted, reactive, ref } from 'vue';
import { Refresh, View, Money, Document, Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import dayjs from 'dayjs';

import {
  WorkshopPaymentApi,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  SOURCE_TYPES,
} from '@/api/service/workshop-payment.api';
import { createPaymentUseCases } from '@/infrastructure/payment/usecasesFactory';

defineOptions({ name: 'ServiceWorkshopCounterPaymentList' });

const useCases = createPaymentUseCases(WorkshopPaymentApi);
const loading = ref(false);
const submitting = ref(false);
const query = ref('');
const sourceType = ref<string | undefined>(undefined);
const paymentStatus = ref<string | undefined>(undefined);

const sourceTypeOptions = SOURCE_TYPES;
const paymentStatusOptions = PAYMENT_STATUSES;
const paymentMethods = PAYMENT_METHODS;
const paymentStatuses = PAYMENT_STATUSES.filter((s) => ['Paid', 'Unpaid'].includes(s.value));

const pagination = ref({ current: 1, size: 10, total: 0 });
const data = ref<any[]>([]);

const paginationSummary = computed(() => {
  const total = pagination.value.total || 0;
  if (total === 0) return 'Hiển thị 0 tới 0 của 0 dữ liệu';
  const start = (pagination.value.current - 1) * pagination.value.size + 1;
  const end = Math.min(pagination.value.current * pagination.value.size, total);
  return `Hiển thị ${start} tới ${end} của ${total} dữ liệu`;
});

const handleRowCommand = (command: string, row: any) => {
  switch (command) {
    case 'pay':
      openPaymentDialog(row);
      break;
    case 'print':
      printReceipt(row);
      break;
    case 'detail':
      openDetail(row.id);
      break;
  }
};

const stats = reactive({
  unpaid: 0,
  unpaidAmount: 0,
  partial: 0,
  partialAmount: 0,
  paidToday: 0,
  paidTodayAmount: 0,
  monthRevenue: 0,
});

const columns = computed(() => [
  {
    prop: 'paymentNumber',
    label: 'Mã phiếu',
    minWidth: 150,
    useSlot: true,
    slot: 'paymentNumber',
  },
  {
    prop: 'sourceType',
    label: 'Loại phiếu',
    width: 130,
    useSlot: true,
    slot: 'sourceType',
  },
  { prop: 'customerName', label: 'Khách hàng', minWidth: 150 },
  { prop: 'customerPhone', label: 'SĐT', width: 120 },
  { prop: 'vehicleInfo', label: 'Xe / Biển số', minWidth: 140 },
  {
    prop: 'totalAmount',
    label: 'Thành tiền',
    width: 140,
    useSlot: true,
    slot: 'totalAmount',
  },
  {
    prop: 'paymentMethod',
    label: 'HT thanh toán',
    width: 130,
    useSlot: true,
    slot: 'paymentMethod',
  },
  {
    prop: 'paymentStatus',
    label: 'Trạng thái',
    width: 140,
    useSlot: true,
    slot: 'paymentStatus',
  },
  {
    prop: 'paidAt',
    label: 'Ngày thu',
    width: 120,
    useSlot: true,
    slot: 'paidAt',
  },
  {
    prop: 'createdAt',
    label: 'Ngày tạo',
    width: 120,
    useSlot: true,
    slot: 'createdAt',
  },
  {
    prop: 'operation',
    label: 'Hành động',
    width: 200,
    align: 'center' as const,
    fixed: 'right' as const,
    useSlot: true,
    slot: 'operation',
  },
]);

const getSourceTypeLabel = (val: string) => {
  if (!val) return '';
  const lowerVal = val.toLowerCase();
  if (lowerVal === 'repair') return 'Phiếu sửa chữa';
  if (lowerVal === 'maintenance') return 'Phiếu bảo hành';
  const found = SOURCE_TYPES.find((s) => s.value.toLowerCase() === lowerVal);
  return found?.label || val;
};

const getPaymentStatusLabel = (val: string) => {
  if (!val) return '';
  const found = PAYMENT_STATUSES.find((s) => s.value.toLowerCase() === val.toLowerCase());
  return found?.label || val;
};

const getPaymentMethodLabel = (val: string) => {
  if (!val) return '';
  const found = PAYMENT_METHODS.find((m) => m.value.toLowerCase() === val.toLowerCase());
  return found?.label || val;
};

const sourceTypeTagType = (val: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (!val) return 'primary';
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    repairorder: 'danger',
    repair: 'danger',
    maintenance: 'info',
    warranty: 'info',
    servicebooking: 'primary',
  };
  return map[val.toLowerCase()] || 'primary';
};

const paymentStatusTagType = (
  val: string
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (!val) return 'primary';
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    paid: 'success',
    unpaid: 'danger',
    partial: 'warning',
    refunded: 'info',
  };
  return map[val.toLowerCase()] || 'primary';
};

const formatCurrency = (val: number) => {
  if (!val) return '0';
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(val);
};

const formatDate = (d?: string) => {
  if (!d) return '—';
  return dayjs(d).format('DD/MM/YYYY');
};

const formatDateTime = (d?: string) => {
  if (!d) return '—';
  return dayjs(d).format('DD/MM/YYYY HH:mm');
};

const paymentDialogVisible = ref(false);
const paymentFormRef = ref<FormInstance>();
const editingPaymentId = ref<number | null>(null);

const paymentForm = reactive({
  sourceType: 'RepairOrder' as string,
  sourceId: 0,
  customerName: '',
  customerPhone: '',
  vehicleInfo: '',
  serviceDescription: '',
  subTotal: 0,
  discountAmount: 0,
  totalAmount: 0,
  paymentMethod: 'Cash',
  paymentStatus: 'Paid',
  notes: '',
});

const paymentFormRules: FormRules = {
  customerName: [{ required: true, message: 'Nhập tên khách hàng', trigger: 'blur' }],
  customerPhone: [{ required: true, message: 'Nhập SĐT', trigger: 'blur' }],
  subTotal: [{ required: true, message: 'Nhập tạm tính', trigger: 'blur' }],
  totalAmount: [{ required: true, message: 'Nhập tổng thanh toán', trigger: 'blur' }],
  paymentMethod: [{ required: true, message: 'Chọn phương thức', trigger: 'change' }],
};

const paymentDialogTitle = computed(() =>
  editingPaymentId.value ? 'Cập nhật thanh toán' : 'Thu tiền - Tạo phiếu thu'
);

const calcTotalValue = computed(() => {
  return Math.max(0, (paymentForm.subTotal || 0) - (paymentForm.discountAmount || 0));
});

function calcTotal() {
  paymentForm.totalAmount = calcTotalValue.value;
}

function openPaymentDialog(row: any) {
  editingPaymentId.value = row.id;
  Object.assign(paymentForm, {
    sourceType: row.sourceType,
    sourceId: row.sourceId,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    vehicleInfo: row.vehicleInfo || '',
    serviceDescription: row.serviceDescription || '',
    subTotal: row.totalAmount,
    discountAmount: 0,
    totalAmount: row.totalAmount,
    paymentMethod: 'Cash',
    paymentStatus: 'Paid',
    notes: '',
  });
  paymentDialogVisible.value = true;
}

async function handlePaymentSubmit() {
  if (!paymentFormRef.value) return;
  await paymentFormRef.value.validate(async (valid) => {
    if (!valid) return;
    submitting.value = true;
    try {
      const payload = {
        sourceType: paymentForm.sourceType,
        sourceId: paymentForm.sourceId,
        customerName: paymentForm.customerName,
        customerPhone: paymentForm.customerPhone,
        vehicleInfo: paymentForm.vehicleInfo || undefined,
        serviceDescription: paymentForm.serviceDescription || undefined,
        subTotal: paymentForm.subTotal,
        discountAmount: paymentForm.discountAmount,
        totalAmount: calcTotalValue.value,
        paymentMethod: paymentForm.paymentMethod,
        paymentStatus: paymentForm.paymentStatus,
        notes: paymentForm.notes || undefined,
      };

      let id;
      if (editingPaymentId.value) {
        await WorkshopPaymentApi.update(editingPaymentId.value, payload);
        id = editingPaymentId.value;
      } else {
        id = await useCases.create.call(payload as any);
      }

      if (id) {
        ElMessage.success(editingPaymentId.value ? 'Cập nhật thành công!' : 'Thu tiền thành công!');
        paymentDialogVisible.value = false;
        await refreshData();
      }
    } catch (e: any) {
      ElMessage.error(e?.message || 'Thu tiền thất bại.');
    } finally {
      submitting.value = false;
    }
  });
}

const receiptDialogVisible = ref(false);
const receiptData = ref<any>(null);

async function printReceipt(row: any) {
  const detail = await useCases.getDetail.call(row.id);
  if (detail) {
    receiptData.value = detail;
    receiptDialogVisible.value = true;
  }
}

function doPrint() {
  if (!receiptData.value) return;
  const w = window.open('', '_blank', 'width=400,height=600');
  if (!w) return;
  const r = receiptData.value;
  w.document.write(`
    <html>
    <head><title>Phiếu thu - ${escapeHtml(r.paymentNumber)}</title>
    <style>
      body { font-family: 'Courier New', monospace; padding: 20px; font-size: 13px; }
      h2 { text-align: center; margin: 0; }
      .row { display: flex; justify-content: space-between; margin: 4px 0; }
      .total { font-size: 16px; font-weight: bold; border-top: 1px dashed #000; padding-top: 8px; margin-top: 8px; }
      .center { text-align: center; }
      @media print { body { padding: 10px; } }
</style>
    </head>
    <body>
      <h2>ANH EM MOTOR</h2>
      <p class="center">Xưởng dịch vụ sửa chữa xe máy</p>
      <p class="center">--- PHIẾU THU ---</p>
      <div class="row"><span>Phiếu số:</span><b>${escapeHtml(r.paymentNumber)}</b></div>
      <div class="row"><span>Ngày:</span><b>${formatDate(r.paidAt || r.createdAt)}</b></div>
      <div class="row"><span>Khách:</span><b>${escapeHtml(r.customerName)}</b></div>
      <div class="row"><span>SĐT:</span><b>${escapeHtml(r.customerPhone)}</b></div>
      ${r.vehicleInfo ? `<div class="row"><span>Xe:</span><b>${escapeHtml(r.vehicleInfo)}</b></div>` : ''}
      ${r.serviceDescription ? `<div class="row"><span>Dịch vụ:</span><b>${escapeHtml(r.serviceDescription)}</b></div>` : ''}
      <div class="row"><span>Tạm tính:</span><b>${formatCurrency(r.subTotal)} đ</b></div>
      <div class="row"><span>Giảm giá:</span><b>-${formatCurrency(r.discountAmount)} đ</b></div>
      <div class="total row"><span>THÀNH TIỀN:</span><b>${formatCurrency(r.totalAmount)} đ</b></div>
      <div class="row"><span>HT thanh toán:</span><b>${getPaymentMethodLabel(r.paymentMethod)}</b></div>
      ${r.notes ? `<div class="row"><span>Ghi chú:</span><b>${escapeHtml(r.notes)}</b></div>` : ''}
      <p class="center" style="margin-top:30px">Cảm ơn quý khách!</p>
    </body>
    </html>
  `);
  w.document.close();
  w.focus();
  w.print();
}

const router = useRouter();
function openDetail(id: number) {
  router.push({
    name: 'ServiceWorkshopPaymentDetail',
    params: { id: String(id) },
  });
}

async function fetchData() {
  loading.value = true;
  try {
    const result = await useCases.getList.call({
      current: pagination.value.current,
      size: pagination.value.size,
      sourceType: sourceType.value,
      paymentStatus: paymentStatus.value,
      search: query.value.trim() || undefined,
    });
    if (result) {
      data.value = result.items.map((x: any) => ({
        id: x.id,
        paymentNumber: x.paymentNumber,
        sourceType: x.sourceType,
        sourceId: x.sourceId,
        customerName: x.customerName,
        customerPhone: x.customerPhone,
        vehicleInfo: x.vehicleInfo,
        serviceDescription: x.serviceDescription,
        subTotal: x.subTotal,
        discountAmount: x.discountAmount,
        totalAmount: x.totalAmount,
        paymentMethod: x.paymentMethod,
        paymentStatus: x.paymentStatus,
        paidAt: x.paidAt,
        createdAt: x.createdAt,
      }));
      pagination.value.total = result.totalCount;
    } else {
      data.value = [];
      pagination.value.total = 0;
    }

    const statsResult = await useCases.getStats.call();
    if (statsResult) {
      Object.assign(stats, statsResult);
    }
  } catch (e: any) {
    ElMessage.error(e?.message || 'Không thể tải danh sách phiếu thanh toán');
    data.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
}

const refreshData = async () => {
  await fetchData();
};
const handleSearch = async () => {
  pagination.value.current = 1;
  await fetchData();
};
const handleReset = async () => {
  query.value = '';
  sourceType.value = undefined;
  paymentStatus.value = undefined;
  pagination.value.current = 1;
  await fetchData();
};
const handleSizeChange = async (size: number) => {
  pagination.value.size = size;
  pagination.value.current = 1;
  await fetchData();
};
const handleCurrentChange = async (current: number) => {
  pagination.value.current = current;
  await fetchData();
};

onMounted(() => {
  refreshData();
});
</script>

<template>
  <div class="resp-page">
    <ElCard shadow="never" class="standard-list-card">
      <div class="filter-bar">
        <div class="filter-bar__left">
          <div class="filter-field">
            <span class="filter-field__label">Loại phiếu</span>
            <ElSelect
              v-model="sourceType"
              placeholder="Tất cả loại"
              clearable
              class="filter-field__control"
              @change="handleSearch"
            >
              <ElOption
                v-for="s in sourceTypeOptions"
                :key="s.value"
                :label="s.label"
                :value="s.value"
              />
            </ElSelect>
          </div>

          <div class="filter-field">
            <span class="filter-field__label">Trạng thái TT</span>
            <ElSelect
              v-model="paymentStatus"
              placeholder="Tất cả trạng thái"
              clearable
              class="filter-field__control"
              @change="handleSearch"
            >
              <ElOption
                v-for="s in paymentStatusOptions"
                :key="s.value"
                :label="s.label"
                :value="s.value"
              />
            </ElSelect>
          </div>
        </div>

        <div class="filter-bar__right">
          <ElButton type="primary" :loading="loading" @click="handleSearch">Tìm</ElButton>
          <ElButton :icon="Refresh" plain type="primary" :loading="loading" @click="handleReset">
            Tải lại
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
            v-model="query"
            placeholder="Mã phiếu, tên KH, SĐT, biển số..."
            clearable
            size="small"
            class="table-toolbar__search-input"
            @keyup.enter="handleSearch"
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
            <ElDropdown trigger="click" @command="(cmd: string) => handleRowCommand(cmd, row)">
              <ElButton size="small" plain>
                Hành động
                <ArtSvgIcon icon="ri:arrow-down-s-line" class="ml-1" />
              </ElButton>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem v-if="row.paymentStatus === 'Unpaid'" command="pay">
                    <ElIcon><Money /></ElIcon>
                    Thu tiền
                  </ElDropdownItem>
                  <ElDropdownItem v-if="row.paymentStatus === 'Paid'" command="print">
                    <ElIcon><Document /></ElIcon>
                    In phiếu
                  </ElDropdownItem>
                  <ElDropdownItem command="detail" divided>
                    <ElIcon><View /></ElIcon>
                    Chi tiết
                  </ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="paymentNumber" label="Mã phiếu" min-width="165">
          <template #default="{ row }">
            <button
              type="button"
              class="code-highlight bg-transparent border-0 p-0 cursor-pointer hover:underline text-left"
              @click="openDetail(row.id)"
            >
              {{ row.paymentNumber }}
            </button>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="sourceType" label="Loại phiếu" min-width="145" align="center">
          <template #default="{ row }">
            <ElTag :type="sourceTypeTagType(row.sourceType)" effect="light">
              {{ getSourceTypeLabel(row.sourceType) }}
            </ElTag>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="customerName" label="Khách hàng" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-standard font-medium">{{ row.customerName || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="customerPhone" label="SĐT" min-width="130">
          <template #default="{ row }">
            <span class="cell-standard">{{ row.customerPhone || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="vehicleInfo" label="Xe / Biển số" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="cell-standard">{{ row.vehicleInfo || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="totalAmount" label="Thành tiền" min-width="140" align="right">
          <template #default="{ row }">
            <span class="cell-standard font-semibold">{{ formatCurrency(row.totalAmount) }} đ</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="paymentMethod" label="HT thanh toán" min-width="140" align="center">
          <template #default="{ row }">
            <span class="cell-standard">{{ getPaymentMethodLabel(row.paymentMethod) || '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="paymentStatus" label="Trạng thái" min-width="140" align="center">
          <template #default="{ row }">
            <ElTag :type="paymentStatusTagType(row.paymentStatus)" effect="light">
              {{ getPaymentStatusLabel(row.paymentStatus) }}
            </ElTag>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="paidAt" label="Ngày thu" min-width="155" align="center">
          <template #default="{ row }">
            <span class="cell-standard">{{ row.paidAt ? formatDateTime(row.paidAt) : '—' }}</span>
          </template>
        </ElTableColumn>

        <ElTableColumn prop="createdAt" label="Ngày tạo" min-width="130" align="center">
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
          :current-page="pagination.current"
          :page-size="pagination.size"
          :total="pagination.total"
          @current-change="handleCurrentChange"
        />
      </div>
    </ElCard>

    <ElDialog
      v-model="paymentDialogVisible"
      :title="paymentDialogTitle"
      width="620px"
      :destroy-on-close="true"
    >
      <ElForm
        ref="paymentFormRef"
        :model="paymentForm"
        :rules="paymentFormRules"
        label-position="top"
      >
        <div class="bg-blue-50/60 dark:bg-blue-950/30 rounded-xl p-4 mb-4 space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-slate-500">Khách hàng:</span>
            <b>{{ paymentForm.customerName }}</b>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-slate-500">SĐT:</span>
            <b>{{ paymentForm.customerPhone }}</b>
          </div>
          <div class="flex justify-between text-sm" v-if="paymentForm.vehicleInfo">
            <span class="text-slate-500">Xe:</span>
            <b>{{ paymentForm.vehicleInfo }}</b>
          </div>
          <div class="flex justify-between text-sm" v-if="paymentForm.serviceDescription">
            <span class="text-slate-500">Dịch vụ:</span>
            <b>{{ paymentForm.serviceDescription }}</b>
          </div>
        </div>

        <div class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <ElFormItem label="Tạm tính" prop="subTotal">
            <ElInputNumber
              v-model="paymentForm.subTotal"
              :min="0"
              :step="10000"
              class="w-full"
              :controls="false"
              @change="calcTotal"
            />
          </ElFormItem>
          <ElFormItem v-if="false" label="Giảm giá" prop="discountAmount">
            <ElInputNumber
              v-model="paymentForm.discountAmount"
              :min="0"
              :step="10000"
              class="w-full"
              :controls="false"
              @change="calcTotal"
            />
          </ElFormItem>
        </div>

        <ElFormItem label="Tổng thanh toán">
          <div class="text-2xl font-black text-red-600">{{ formatCurrency(calcTotalValue) }} đ</div>
        </ElFormItem>

        <div class="resp-stats-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <ElFormItem label="Phương thức TT" prop="paymentMethod">
            <ElSelect v-model="paymentForm.paymentMethod" class="w-full">
              <ElOption
                v-for="m in paymentMethods"
                :key="m.value"
                :label="m.label"
                :value="m.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="Trạng thái" prop="paymentStatus">
            <ElSelect v-model="paymentForm.paymentStatus" class="w-full">
              <ElOption
                v-for="s in paymentStatuses"
                :key="s.value"
                :label="s.label"
                :value="s.value"
              />
            </ElSelect>
          </ElFormItem>
        </div>

        <ElFormItem label="Ghi chú">
          <ElInput
            v-model="paymentForm.notes"
            type="textarea"
            :rows="2"
            placeholder="Ghi chú thêm (VD: khách đưa thiếu 50k...)"
          />
        </ElFormItem>
      </ElForm>

      <template #footer>
        <div class="flex justify-end gap-2">
          <ElButton @click="paymentDialogVisible = false">Hủy bỏ</ElButton>
          <ElButton type="success" :loading="submitting" @click="handlePaymentSubmit">
            <ArtSvgIcon icon="ri:checkbox-circle-line" /> Xác nhận thu tiền
          </ElButton>
        </div>
      </template>
    </ElDialog>

    <ElDialog
      v-model="receiptDialogVisible"
      title="Phiếu thu dịch vụ"
      width="480px"
      :destroy-on-close="true"
    >
      <div v-if="receiptData" class="space-y-3 text-sm">
        <div class="text-center border-b pb-3">
          <h2 class="text-lg font-black">ANH EM MOTOR</h2>
          <p class="text-xs text-slate-400">Xưởng dịch vụ sửa chữa xe máy</p>
          <p class="text-xs text-slate-400">Phiếu thu: {{ receiptData.paymentNumber }}</p>
        </div>
        <div class="space-y-1">
          <div class="flex justify-between">
            <span class="text-slate-500">Ngày:</span>
            <b>{{ formatDate(receiptData.paidAt || receiptData.createdAt) }}</b>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">Khách hàng:</span>
            <b>{{ receiptData.customerName }}</b>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">SĐT:</span>
            <b>{{ receiptData.customerPhone }}</b>
          </div>
          <div class="flex justify-between" v-if="receiptData.vehicleInfo">
            <span class="text-slate-500">Xe:</span>
            <b>{{ receiptData.vehicleInfo }}</b>
          </div>
          <div class="flex justify-between" v-if="receiptData.serviceDescription">
            <span class="text-slate-500">Dịch vụ:</span>
            <b>{{ receiptData.serviceDescription }}</b>
          </div>
        </div>
        <div class="border-t pt-3 space-y-1">
          <div class="flex justify-between">
            <span>Tạm tính:</span>
            <b>{{ formatCurrency(receiptData.subTotal) }} đ</b>
          </div>
          <div class="flex justify-between text-red-600">
            <span>Giảm giá:</span>
            <b>- {{ formatCurrency(receiptData.discountAmount) }} đ</b>
          </div>
          <div class="flex justify-between text-lg font-black border-t pt-2">
            <span>Thành tiền:</span>
            <span class="text-red-600">{{ formatCurrency(receiptData.totalAmount) }} đ</span>
          </div>
        </div>
        <div class="border-t pt-3 space-y-1">
          <div class="flex justify-between">
            <span class="text-slate-500">Hình thức:</span>
            <b>{{ getPaymentMethodLabel(receiptData.paymentMethod) }}</b>
          </div>
          <div class="flex justify-between" v-if="receiptData.notes">
            <span class="text-slate-500">Ghi chú:</span>
            <b>{{ receiptData.notes }}</b>
          </div>
        </div>
        <div class="text-center text-xs text-slate-300 pt-3 border-t">
          Cảm ơn quý khách đã sử dụng dịch vụ!
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <ElButton @click="receiptDialogVisible = false">Đóng</ElButton>
          <ElButton type="primary" @click="doPrint">
            <ArtSvgIcon icon="ri:printer-line" /> In phiếu
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </div>
</template>
