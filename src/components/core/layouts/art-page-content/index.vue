<script setup lang="ts">
import type { CSSProperties } from 'vue';
import { useRoute } from 'vue-router';
import { useAutoLayoutHeight } from '@/common/composables/useLayoutHeight';
import { useSettingStore } from '@/application/store/setting';
import { useWorktabStore } from '@/application/store/worktab';
import ArtPageGuide from '@/components/core/guides/art-page-guide/index.vue';
import { resolvePageGuide } from '@/config/pageGuides';

defineOptions({ name: 'ArtPageContent' });

const route = useRoute();
const { containerMinHeight } = useAutoLayoutHeight();
const { pageTransition, containerWidth, refresh } = storeToRefs(useSettingStore());
const { keepAliveExclude } = storeToRefs(useWorktabStore());

const isRefresh = shallowRef(true);
const isOpenRouteInfo = import.meta.env.VITE_OPEN_ROUTE_INFO;
const showTransitionMask = ref(false);

const isFirstLoad = ref(true);

const isFullPage = computed(() => route.matched.some((r) => r.meta?.isFullPage));
const currentPageGuide = computed(() => resolvePageGuide(route));
const prevIsFullPage = ref(isFullPage.value);

const actualTransition = computed(() => {
  if (isFirstLoad.value) return '';
  if (prevIsFullPage.value && !isFullPage.value) return '';
  return pageTransition.value;
});

watch(isFullPage, (val, oldVal) => {
  if (val !== oldVal) {
    showTransitionMask.value = true;
    setTimeout(() => {
      showTransitionMask.value = false;
    }, 50);
  }

  nextTick(() => {
    prevIsFullPage.value = val;
  });
});

const containerStyle = computed((): CSSProperties =>
  isFullPage.value
    ? {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100vh',
        zIndex: 2500,
        background: 'var(--default-bg-color)',
      }
    : {
        maxWidth: containerWidth.value,
      }
);

const contentStyle = computed((): CSSProperties => ({
  minHeight: containerMinHeight.value,
}));

const reload = () => {
  isRefresh.value = false;
  nextTick(() => {
    isRefresh.value = true;
  });
};

watch(refresh, reload, { flush: 'post' });

onMounted(() => {
  nextTick(() => {
    isFirstLoad.value = false;
  });
});
</script>

<template>
  <div class="layout-content" :class="{ 'overflow-auto': isFullPage }" :style="containerStyle">
    <div id="app-content-header">
      <ArtFestivalTextScroll v-if="!isFullPage" />

      <div
        v-if="isOpenRouteInfo === 'true'"
        class="px-2 py-1.5 mb-3 text-sm text-g-500 bg-g-200 border-full-d rounded-md"
      >
        router meta：{{ route.meta }}
      </div>

      <ArtPageGuide v-if="!isFullPage && currentPageGuide" :guide="currentPageGuide" />
    </div>

    <RouterView v-if="isRefresh" v-slot="{ Component, route }" :style="contentStyle">
      <Transition :name="showTransitionMask ? '' : actualTransition" mode="default" appear>
        <KeepAlive :max="10" :exclude="keepAliveExclude">
          <component
            class="art-page-view"
            :is="Component"
            :key="route.path"
            v-if="route.meta.keepAlive"
          />
        </KeepAlive>
      </Transition>

      <Transition :name="showTransitionMask ? '' : actualTransition" mode="default" appear>
        <component
          class="art-page-view"
          :is="Component"
          :key="route.path"
          v-if="!route.meta.keepAlive"
        />
      </Transition>
    </RouterView>

    <div
      class="flex items-center justify-center py-6 mt-4 text-sm text-gray-500 dark:text-gray-400 gap-2"
    >
      <span>&copy; 2026 CÔNG NGHỆ ĐƯỢC PHÁT TRIỂN BỞI ANHEM TEAM - </span>
      <img
        src="@/assets/images/common/logo.webp"
        alt="AnhEm Motor Logo"
        class="h-8 object-contain ml-1"
      />
    </div>

    <Teleport to="body">
      <div
        v-show="showTransitionMask"
        class="fixed top-0 left-0 z-[2000] w-screen h-screen pointer-events-none bg-box"
      />
    </Teleport>
  </div>
</template>
