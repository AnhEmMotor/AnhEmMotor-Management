<script lang="ts" setup>
import { computed, ref, type PropType } from 'vue';
import type { AppRouteRecord } from '@/types/router';
import { handleMenuJump } from '@/common/utils/navigation';
import { formatMenuTitle } from '@/common/utils/router';

const props = defineProps({
  item: {
    type: Object as PropType<AppRouteRecord>,
    required: true,
  },
  theme: {
    type: Object,
    default: () => ({}),
  },
  isMobile: Boolean,
  level: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['close']);

const filteredChildren = computed(() => {
  return props.item.children?.filter((child) => !child.meta.isHide) || [];
});

const isNavigableRoute = computed(() => {
  return !!(
    !props.item.meta.isHide &&
    ((props.item.path && props.item.path.trim()) ||
      props.item.meta.link ||
      props.item.meta.isIframe === true) &&
    (props.item.component || props.item.meta.link || props.item.meta.isIframe === true)
  );
});

const hasChildren = computed(() => {
  return filteredChildren.value.length > 0;
});

const openInNewTab = ref(false);

const onMenuMouseDown = (e: MouseEvent) => {
  openInNewTab.value = e.ctrlKey || e.metaKey;
};

const onMenuAuxClick = (e: MouseEvent, item: AppRouteRecord) => {
  if (e.button === 1) {
    e.preventDefault();
    handleMenuJump(item, false, true);
  }
};

const goPage = (item: AppRouteRecord) => {
  const newTab = openInNewTab.value;
  openInNewTab.value = false;
  if (!newTab) {
    closeMenu();
  }
  handleMenuJump(item, false, newTab);
};

const closeMenu = () => {
  emit('close');
};
</script>

<template>
  <ElSubMenu v-if="hasChildren" :index="item.path || item.meta.title" class="!p-0">
    <template #title>
      <ArtSvgIcon :icon="item.meta.icon" :color="theme?.iconColor" class="mr-1 text-lg" />
      <span class="text-md">{{ formatMenuTitle(item.meta.title) }}</span>
      <div v-if="item.meta.showBadge" class="art-badge art-badge-horizontal" />
      <div v-if="item.meta.showTextBadge" class="art-text-badge">
        {{ item.meta.showTextBadge }}
      </div>
    </template>

    <HorizontalSubmenu
      v-for="child in filteredChildren"
      :key="child.path"
      :item="child"
      :theme="theme"
      :is-mobile="isMobile"
      :level="level + 1"
      @close="closeMenu"
    />
  </ElSubMenu>

  <ElMenuItem
    v-else-if="isNavigableRoute"
    :index="item.path || item.meta.title"
    @mousedown="onMenuMouseDown"
    @auxclick="onMenuAuxClick($event, item)"
    @click="goPage(item)"
  >
    <ArtSvgIcon
      :icon="item.meta.icon"
      :color="theme?.iconColor"
      class="mr-1 text-lg"
      :style="{ color: theme.iconColor }"
    />
    <span class="text-md">{{ formatMenuTitle(item.meta.title) }}</span>
    <div
      v-if="item.meta.showBadge"
      class="art-badge"
      :style="{ right: level === 0 ? '10px' : '20px' }"
    />
    <div v-if="item.meta.showTextBadge && level !== 0" class="art-text-badge">
      {{ item.meta.showTextBadge }}
    </div>
  </ElMenuItem>
</template>

<style scoped>
:deep(.el-sub-menu__title .el-sub-menu__icon-arrow) {
  right: 10px !important;
}
</style>
