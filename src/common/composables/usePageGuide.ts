import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { resolvePageGuide } from '@/config/pageGuides';

const isPageGuideOpen = ref(false);
let watcherInitialized = false;

export function usePageGuide() {
  const route = useRoute();

  if (!watcherInitialized) {
    watcherInitialized = true;
    watch(
      () => route.path,
      () => {
        isPageGuideOpen.value = false;
      }
    );
  }

  const currentPageGuide = computed(() => resolvePageGuide(route));

  const togglePageGuide = () => {
    isPageGuideOpen.value = !isPageGuideOpen.value;
  };

  const closePageGuide = () => {
    isPageGuideOpen.value = false;
  };

  return {
    isPageGuideOpen,
    currentPageGuide,
    togglePageGuide,
    closePageGuide,
  };
}
