<script setup lang="ts">
import { computed } from 'vue';
import type { AppRouteRecord } from '@/types/router';
import { formatMenuTitle } from '@/common/utils/router';
import { handleMenuJump } from '@/common/utils/navigation';
import { useSettingStore } from '@/application/store/setting';

interface MenuTheme {
  iconColor?: string;
}

interface Props {
  title?: string;

  list?: AppRouteRecord[];

  theme?: MenuTheme;

  isMobile?: boolean;

  level?: number;
}

interface Emits {
  (e: 'close'): void;
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  list: () => [],
  theme: () => ({}),
  isMobile: false,
  level: 0,
});

const emit = defineEmits<Emits>();

const settingStore = useSettingStore();

const { menuOpen } = storeToRefs(settingStore);

const filteredMenuItems = computed(() => filterRoutes(props.list));

const openInNewTab = ref(false);

const onMenuMouseDown = (e: MouseEvent): void => {
  openInNewTab.value = e.ctrlKey || e.metaKey;
};

const onMenuAuxClick = (e: MouseEvent, item: AppRouteRecord): void => {
  if (e.button === 1) {
    e.preventDefault();
    handleMenuJump(item, false, true);
  }
};

const goPage = (item: AppRouteRecord): void => {
  const newTab = openInNewTab.value;
  openInNewTab.value = false;
  if (!newTab) {
    closeMenu();
  }
  handleMenuJump(item, false, newTab);
};

const closeMenu = (): void => {
  emit('close');
};

const isNavigableRoute = (item: AppRouteRecord): boolean => {
  return !!(
    !item.meta.isHide &&
    ((item.path && item.path.trim()) || item.meta.link || item.meta.isIframe === true) &&
    (item.component || item.meta.link || item.meta.isIframe === true)
  );
};

const filterRoutes = (items: AppRouteRecord[]): AppRouteRecord[] => {
  return items
    .filter((item) => {
      if (item.meta.isHide) {
        return false;
      }

      if (item.children && item.children.length > 0) {
        const filteredChildren = filterRoutes(item.children);
        return filteredChildren.length > 0 || isNavigableRoute(item);
      }

      return isNavigableRoute(item);
    })
    .map((item) => ({
      ...item,
      children: item.children ? filterRoutes(item.children) : undefined,
    }));
};

const hasChildren = (item: AppRouteRecord): boolean => {
  if (!item.children || item.children.length === 0) {
    return false;
  }
  const filteredChildren = filterRoutes(item.children);
  return filteredChildren.length > 0;
};

const getUniqueKey = (item: AppRouteRecord, index: number): string => {
  return `${item.path || item.meta.title || 'menu'}-${props.level}-${index}`;
};
</script>

<template>
  <template v-for="(item, index) in filteredMenuItems" :key="getUniqueKey(item, index)">
    <ElSubMenu v-if="hasChildren(item)" :index="item.path || item.meta.title" :level="level">
      <template #title>
        <div class="menu-icon flex-cc">
          <ArtSvgIcon
            :icon="item.meta.icon"
            :color="theme?.iconColor"
            :style="{ color: theme.iconColor }"
          />
        </div>
        <span class="menu-name">
          {{ formatMenuTitle(item.meta.title) }}
        </span>
        <div v-if="item.meta.showBadge" class="art-badge" style="right: 10px" />
      </template>

      <SidebarSubmenu
        :list="item.children"
        :is-mobile="isMobile"
        :level="level + 1"
        :theme="theme"
        @close="closeMenu"
      />
    </ElSubMenu>

    <ElMenuItem
      v-else
      :index="String(item.path || item.name || item.meta.title)"
      :level-item="level + 1"
      @mousedown="onMenuMouseDown"
      @auxclick="onMenuAuxClick($event, item)"
      @click="goPage(item)"
    >
      <div class="menu-icon flex-cc">
        <ArtSvgIcon
          :icon="item.meta.icon"
          :color="theme?.iconColor"
          :style="{ color: theme.iconColor }"
        />
      </div>
      <div
        v-show="item.meta.showBadge && level === 0 && !menuOpen"
        class="art-badge"
        style="right: 5px"
      />

      <template #title>
        <span class="menu-name">
          {{ formatMenuTitle(item.meta.title) }}
        </span>
        <div v-if="item.meta.showBadge" class="art-badge" />
        <div v-if="item.meta.showTextBadge && (level > 0 || menuOpen)" class="art-text-badge">
          {{ item.meta.showTextBadge }}
        </div>
      </template>
    </ElMenuItem>
  </template>
</template>
