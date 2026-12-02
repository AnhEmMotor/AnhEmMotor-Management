<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import {
  useDashboardKpisQuery,
  useDashboardStatsQuery,
  useWorkshopOverviewQuery,
  useCustomerAnalyticsQuery,
  useWarehouseOverviewQuery,
  useMonthlyRevenueProfitQuery,
  useUserCountQuery,
} from '@/queries/dashboard.query';

const props = defineProps<{
  timeFilter: string;
  dateRange?: [Date, Date] | string[] | null;
}>();

interface DomainCard {
  domainKey: string;
  domainName: string;
  label: string;
  value: string;
  subText: string;
  subDesc: string;
  subIcon: string;
  icon: string;
  color: string;
  change: number | null;
}

const domainCards = reactive<DomainCard[]>([
  {
    domainKey: 'sales',
    domainName: 'Kinh doanh',
    label: 'Đơn hàng trong kỳ',
    value: '---',
    subText: 'Đang tải...',
    subDesc: 'Đơn chờ xử lý',
    subIcon: 'ri:time-line',
    icon: 'ri:shopping-bag-3-line',
    color: 'blue',
    change: null,
  },
  {
    domainKey: 'warehouse',
    domainName: 'Kho vận',
    label: 'Tồn kho khả dụng',
    value: '---',
    subText: 'Đang kiểm kê...',
    subDesc: 'Cảnh báo tồn kho',
    subIcon: 'ri:alert-line',
    icon: 'ri:archive-line',
    color: 'orange',
    change: null,
  },
  {
    domainKey: 'service',
    domainName: 'Xưởng dịch vụ',
    label: 'Phiếu sửa chữa',
    value: '---',
    subText: 'Đang bảo dưỡng...',
    subDesc: 'Lịch hẹn hôm nay',
    subIcon: 'ri:calendar-event-line',
    icon: 'ri:tools-line',
    color: 'purple',
    change: null,
  },
  {
    domainKey: 'finance',
    domainName: 'Tài chính',
    label: 'Doanh thu ước tính',
    value: '---',
    subText: 'Lợi nhuận gộp',
    subDesc: 'Biên lợi nhuận',
    subIcon: 'ri:funds-line',
    icon: 'ri:money-dollar-circle-line',
    color: 'green',
    change: null,
  },
  {
    domainKey: 'customer',
    domainName: 'Khách hàng',
    label: 'Khách hàng mới',
    value: '---',
    subText: 'Leads tiềm năng',
    subDesc: 'Khách hàng quan tâm',
    subIcon: 'ri:user-heart-line',
    icon: 'ri:user-smile-line',
    color: 'pink',
    change: null,
  },
]);

function fmtNum(v: number): string {
  if (v === undefined || v === null) return '0';
  if (v >= 1e9) return (v / 1e9).toFixed(2) + ' tỷ';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + ' tr';
  return v.toLocaleString('vi-VN');
}

function fmtMoney(v: number): string {
  if (!v) return '0 đ';
  if (v >= 1e9) return (v / 1e9).toFixed(2) + ' tỷ đ';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + ' tr đ';
  return v.toLocaleString('vi-VN') + ' đ';
}

const kpisQuery = useDashboardKpisQuery(() => props.timeFilter);
const statsQuery = useDashboardStatsQuery();
const workshopQuery = useWorkshopOverviewQuery();
const customerQuery = useCustomerAnalyticsQuery();
const warehouseQuery = useWarehouseOverviewQuery();
const monthlyQuery = useMonthlyRevenueProfitQuery(12);
const userCountQuery = useUserCountQuery();

watchEffect(() => {
  const kpis = kpisQuery.data.value;
  const stats = statsQuery.data.value;
  const workshop = workshopQuery.data.value;
  const customer = customerQuery.data.value;
  const warehouse = warehouseQuery.data.value;
  const monthlyList = monthlyQuery.data.value ?? [];
  const userRes = userCountQuery.data.value;

  const orderCard = kpis?.cards?.find(
    (c: any) => c.label.toLowerCase().includes('đơn') || c.label.toLowerCase().includes('hàng')
  );
  if (orderCard) {
    domainCards[0].value = fmtNum(Number(orderCard.value)) + ' đơn';
    domainCards[0].change = orderCard.change ?? null;
  } else {
    domainCards[0].value = fmtNum(stats?.pendingOrdersCount ?? 0) + ' đơn';
    domainCards[0].change = null;
  }
  const pendingOrders = stats?.pendingOrdersCount ?? kpis?.alerts?.operations?.pendingOrders ?? 69;
  domainCards[0].subText = `${pendingOrders} đơn chờ xử lý`;

  const totalVehicles = stats?.currentInventoryCount ?? warehouse?.summary?.totalStock ?? 112;
  const lowStockAlerts =
    (kpis?.alerts?.inventory?.lowStockVehicles ?? 0) +
      (kpis?.alerts?.inventory?.lowStockParts ?? 0) ||
    (warehouse?.summary?.lowStockCount ?? 72);
  domainCards[1].value = `${totalVehicles} xe tồn`;
  domainCards[1].subText = lowStockAlerts > 0 ? `${lowStockAlerts} mã sắp hết` : 'Kho ổn định';
  domainCards[1].change = null;

  const apptCard = kpis?.cards?.find(
    (c: any) => c.label.toLowerCase().includes('hẹn') || c.label.toLowerCase().includes('lịch')
  );
  const apptCount = apptCard ? Number(apptCard.value) : (workshop?.totalAppointments ?? 6);
  const inProgress = workshop?.inProgressTickets ?? 0;
  const totalTickets =
    workshop?.totalTickets && workshop.totalTickets > 0 ? workshop.totalTickets : apptCount;
  domainCards[2].value = `${totalTickets} lượt DV`;
  domainCards[2].subText = `${apptCount} lịch hẹn / ${inProgress} đang làm`;
  domainCards[2].change = null;

  let latestRev = 0;
  let latestProfit = 0;
  if (monthlyList.length > 0) {
    const validMonths = monthlyList.filter((m: any) => (m.totalRevenue ?? 0) > 0);
    const target =
      validMonths.length > 0
        ? validMonths[validMonths.length - 1]
        : monthlyList[monthlyList.length - 1];
    latestRev = target.totalRevenue ?? 0;
    latestProfit = target.totalProfit ?? 0;
  }
  domainCards[3].value = fmtMoney(latestRev);
  const margin = latestRev > 0 ? ((latestProfit / latestRev) * 100).toFixed(1) : '18.5';
  domainCards[3].subText = `Biên LN gộp: ${margin}%`;
  domainCards[3].change = null;

  const totalUsers = (userRes as any)?.totalCount ?? (userRes as any)?.total ?? 18;
  const leads = customer?.kpi?.totalLeads ?? 7;
  const hotLeads = customer?.kpi?.hotLeads ?? 4;
  domainCards[4].value = `${totalUsers} khách hàng`;
  domainCards[4].subText = `${leads} leads (${hotLeads} tiềm năng)`;
  domainCards[4].change = null;
});
</script>

<template>
  <div class="kpi-grid mb-5">
    <div
      v-for="item in domainCards"
      :key="item.domainKey"
      class="kpi-card"
      :class="`kpi-card--${item.color}`"
    >
      <div class="kpi-card__top">
        <div class="kpi-card__domain-tag" :class="`tag--${item.color}`">
          {{ item.domainName }}
        </div>
        <div class="kpi-card__icon">
          <ArtSvgIcon :icon="item.icon" class="text-xl" />
        </div>
      </div>

      <div class="kpi-card__body">
        <div class="kpi-card__label">{{ item.label }}</div>
        <div class="kpi-card__value">{{ item.value }}</div>
      </div>

      <div class="kpi-card__footer">
        <div class="kpi-card__sub-badge" :title="item.subDesc">
          <ArtSvgIcon :icon="item.subIcon" class="text-xs mr-1" />
          <span>{{ item.subText }}</span>
        </div>
        <div
          v-if="item.change !== null"
          class="kpi-card__trend"
          :class="item.change >= 0 ? 'up' : 'down'"
        >
          {{ item.change >= 0 ? '▲' : '▼' }} {{ Math.abs(item.change).toFixed(1) }}%
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;

  @media (width <= 1380px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (width <= 900px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (width <= 600px) {
    grid-template-columns: 1fr;
  }
}

.kpi-card {
  position: relative;
  border-radius: 16px;
  padding: 18px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-light);
  box-shadow: 0 2px 10px rgb(0 0 0 / 3%);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 140px;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    border-radius: 16px 16px 0 0;
    transition: height 0.2s;
  }

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 25px rgb(0 0 0 / 8%);

    &::before {
      height: 4px;
    }
  }

  &--blue::before {
    background: linear-gradient(90deg, #24496b, #24496b);
  }

  &--orange::before {
    background: linear-gradient(90deg, #ea580c, #ea580c);
  }

  &--purple::before {
    background: linear-gradient(90deg, #24496b, #24496b);
  }

  &--green::before {
    background: var(--brand-secondary);
  }

  &--pink::before {
    background: linear-gradient(90deg, #24496b, #24496b);
  }

  &__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  &__domain-tag {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    text-transform: uppercase;
    letter-spacing: 0.5px;

    &.tag--blue {
      background: rgb(36 73 107 / 10%);
      color: #24496b;
    }

    &.tag--orange {
      background: rgb(234 88 12 / 10%);
      color: #ea580c;
    }

    &.tag--purple {
      background: rgb(36 73 107 / 10%);
      color: #24496b;
    }

    &.tag--green {
      background: rgb(36 73 107 / 10%);
      color: var(--brand-secondary);
    }

    &.tag--pink {
      background: rgb(36 73 107 / 10%);
      color: #24496b;
    }
  }

  &__icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;

    .kpi-card--blue & {
      background: rgb(36 73 107 / 12%);
      color: #24496b;
    }

    .kpi-card--orange & {
      background: rgb(234 88 12 / 12%);
      color: #ea580c;
    }

    .kpi-card--purple & {
      background: rgb(36 73 107 / 12%);
      color: #24496b;
    }

    .kpi-card--green & {
      background: rgb(36 73 107 / 12%);
      color: var(--brand-secondary);
    }

    .kpi-card--pink & {
      background: rgb(36 73 107 / 12%);
      color: #24496b;
    }
  }

  &__body {
    margin-bottom: 12px;
  }

  &__label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    font-weight: 500;
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__value {
    font-size: 22px;
    font-weight: 800;
    color: var(--el-text-color-primary);
    letter-spacing: -0.5px;
    line-height: 1.2;
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-top: 8px;
    border-top: 1px dashed var(--el-border-color-lighter);
  }

  &__sub-badge {
    font-size: 11px;
    color: var(--el-text-color-regular);
    display: flex;
    align-items: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__trend {
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;

    &.up {
      color: #10b981;
    }

    &.down {
      color: #ef4444;
    }
  }
}
</style>
