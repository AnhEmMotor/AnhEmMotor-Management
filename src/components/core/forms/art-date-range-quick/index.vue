<script setup lang="ts">
import { computed } from 'vue';
import dayjs from 'dayjs';
import { Calendar } from '@element-plus/icons-vue';

defineOptions({ name: 'ArtDateRangeQuick' });

const modelValue = defineModel<[string, string] | null>({
  default: null,
});

const emit = defineEmits<{
  (e: 'change', value: [string, string] | null): void;
}>();

const startDate = computed({
  get: () => modelValue.value?.[0] ?? '',
  set: (val: string) => {
    const end = modelValue.value?.[1] ?? val ?? '';
    const next: [string, string] | null = val || end ? [val || '', end] : null;
    modelValue.value = next;
    emit('change', next);
  },
});

const endDate = computed({
  get: () => modelValue.value?.[1] ?? '',
  set: (val: string) => {
    const start = modelValue.value?.[0] ?? val ?? '';
    const next: [string, string] | null = start || val ? [start, val || ''] : null;
    modelValue.value = next;
    emit('change', next);
  },
});

const presets = [
  { label: 'Hôm nay', days: 0 },
  { label: '7 Ngày', days: -7 },
  { label: '30 Ngày', days: -30 },
  { label: '60 Ngày', days: -60 },
  { label: '90 Ngày', days: -90 },
  { label: '1 năm', days: -365 },
];

const handleChooseTime = (days: number) => {
  const end = dayjs().format('YYYY-MM-DD');
  const start = days === 0 ? end : dayjs().add(days, 'day').format('YYYY-MM-DD');
  const next: [string, string] = [start, end];
  modelValue.value = next;
  emit('change', next);
};

const handleClear = () => {
  modelValue.value = null;
  emit('change', null);
};
</script>

<template>
  <div class="art-date-range-quick flex items-center w-full">
    <ElDatePicker
      v-model="startDate"
      type="date"
      placeholder="DD/MM/YYYY"
      format="DD/MM/YYYY"
      value-format="YYYY-MM-DD"
      clearable
      class="!flex-1 !min-w-[110px]"
    />
    <span
      class="px-2 h-8 inline-flex items-center text-xs font-medium text-[var(--el-text-color-secondary)] bg-[var(--el-fill-color-light)] border-y border-[var(--el-border-color)] select-none"
    >
      đến
    </span>
    <ElDatePicker
      v-model="endDate"
      type="date"
      placeholder="DD/MM/YYYY"
      format="DD/MM/YYYY"
      value-format="YYYY-MM-DD"
      clearable
      class="!flex-1 !min-w-[110px]"
    />
    <ElDropdown trigger="click" @command="handleChooseTime">
      <ElButton
        :icon="Calendar"
        title="Chọn nhanh khoảng thời gian"
        class="!rounded-l-none !ml-[-1px]"
      />
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem v-for="p in presets" :key="p.days" :command="p.days">
            {{ p.label }}
          </ElDropdownItem>
          <ElDropdownItem divided @click="handleClear"> Tất cả thời gian </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>
  </div>
</template>
