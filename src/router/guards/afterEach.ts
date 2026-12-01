import { nextTick } from 'vue';
import { useSettingStore } from '@/application/store/setting';
import type { Router } from 'vue-router';
import NProgress from 'nprogress';
import { useCommon } from '@/common/composables/useCommon';
import { loadingService } from '@/common/utils/ui';
import { getPendingLoading, resetPendingLoading } from './beforeEach';

export function setupAfterEachGuard(router: Router) {
  const { scrollToTop } = useCommon();

  router.afterEach(() => {
    scrollToTop();

    const settingStore = useSettingStore();
    if (settingStore.showNprogress) {
      NProgress.done();

      setTimeout(() => {
        NProgress.remove();
      }, 600);
    }

    if (getPendingLoading()) {
      nextTick(() => {
        loadingService.hideLoading();
        resetPendingLoading();
      });
    }
  });
}
