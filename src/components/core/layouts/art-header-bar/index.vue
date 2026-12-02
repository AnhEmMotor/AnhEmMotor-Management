<script setup lang="ts">
defineProps({
  isPortal: {
    type: Boolean,
    default: false,
  },
});
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useFullscreen, useWindowSize } from '@vueuse/core';
import type { LanguageEnum } from '@/common/enums/appEnum';
import { MenuTypeEnum } from '@/common/enums/appEnum';
import { useSettingStore } from '@/application/store/setting';
import { useUserStore } from '@/application/store/user';
import { useMenuStore } from '@/application/store/menu';
import AppConfig from '@/config';
import { langList as languageOptions } from '@/common/utils/langList';
import { mittBus } from '@/common/utils/sys';
import { themeAnimation } from '@/common/utils/ui/animation';
import { useCommon } from '@/common/composables/useCommon';
import { useHeaderBar } from '@/common/composables/useHeaderBar';
import { usePageGuide } from '@/common/composables/usePageGuide';
import ArtUserMenu from './widget/ArtUserMenu.vue';

defineOptions({ name: 'ArtHeaderBar' });

const isWindows = navigator.userAgent.includes('Windows');

const { isPageGuideOpen, currentPageGuide, togglePageGuide } = usePageGuide();

const router = useRouter();
const { locale } = useI18n();
const { width } = useWindowSize();

const settingStore = useSettingStore();
const userStore = useUserStore();
const menuStore = useMenuStore();

const {
  shouldShowMenuButton,
  shouldShowRefreshButton,
  shouldShowFastEnter,
  shouldShowBreadcrumb,
  shouldShowGlobalSearch,
  shouldShowFullscreen,
  shouldShowNotification,
  shouldShowChat,
  shouldShowLanguage,
  shouldShowSettings,
  shouldShowThemeToggle,
  fastEnterMinWidth: headerBarFastEnterMinWidth,
} = useHeaderBar();

const { menuOpen, showSettingGuide, menuType, isDark, tabStyle } = storeToRefs(settingStore);

const { language } = storeToRefs(userStore);
const { menuList } = storeToRefs(menuStore);

const showNotice = ref(false);

const isLeftMenu = computed(() => menuType.value === MenuTypeEnum.LEFT);
const isDualMenu = computed(() => menuType.value === MenuTypeEnum.DUAL_MENU);
const isTopMenu = computed(() => menuType.value === MenuTypeEnum.TOP);
const isTopLeftMenu = computed(() => menuType.value === MenuTypeEnum.TOP_LEFT);

const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

onMounted(() => {
  initLanguage();
  document.addEventListener('click', bodyCloseNotice);
});

onUnmounted(() => {
  document.removeEventListener('click', bodyCloseNotice);
});

const toggleFullScreen = (): void => {
  toggleFullscreen();
};

const visibleMenu = (): void => {
  settingStore.setMenuOpen(!menuOpen.value);
};

const { refresh } = useCommon();

const toHome = (): void => {
  router.push('/workspace');
};

const reload = (time: number = 0): void => {
  setTimeout(() => {
    refresh();
  }, time);
};

const initLanguage = (): void => {
  locale.value = language.value;
};

const changeLanguage = (lang: LanguageEnum): void => {
  if (locale.value === lang) return;
  locale.value = lang;
  userStore.setLanguage(lang);
  reload(50);
};

const openSetting = (): void => {
  mittBus.emit('openSetting');

  if (showSettingGuide.value) {
    settingStore.hideSettingGuide();
  }
};

const openSearchDialog = (): void => {
  mittBus.emit('openSearchDialog');
};

const bodyCloseNotice = (e: any): void => {
  if (!showNotice.value) return;

  const target = e.target as HTMLElement;

  const isNoticeButton = target.closest('.notice-button');
  const isNoticePanel = target.closest('.art-notification-panel');

  if (!isNoticeButton && !isNoticePanel) {
    showNotice.value = false;
  }
};

const visibleNotice = (): void => {
  showNotice.value = !showNotice.value;
};

const openChat = (): void => {
  mittBus.emit('openChat');
};
</script>

<template>
  <div
    class="w-full bg-[var(--default-bg-color)]"
    :class="[
      tabStyle === 'tab-card' || tabStyle === 'tab-google' ? 'mb-5 max-sm:mb-3 !bg-box' : '',
    ]"
  >
    <div
      class="relative box-border flex-b h-15 leading-15 select-none"
      :class="[
        tabStyle === 'tab-card' || tabStyle === 'tab-google'
          ? 'border-b border-[var(--art-card-border)]'
          : '',
      ]"
    >
      <div class="flex-c flex-1 min-w-0 leading-15" style="display: flex">
        <div class="flex-c c-p" @click="toHome" v-if="isTopMenu || isPortal">
          <ArtLogo class="pl-4.5" />
          <p
            v-if="width >= 1400 || isPortal"
            class="my-0 mx-2 ml-2 text-lg text-[var(--el-text-color-primary)]"
          >
            {{ AppConfig.systemInfo.name }}
          </p>
        </div>

        <ArtLogo
          class="!hidden pl-3.5 overflow-hidden align-[-0.15em] fill-current"
          @click="toHome"
        />

        <ArtIconButton
          v-if="isLeftMenu && shouldShowMenuButton && !isPortal"
          icon="ri:menu-2-fill"
          class="ml-3 max-sm:ml-[7px]"
          @click="visibleMenu"
        />

        <ArtIconButton
          v-if="shouldShowRefreshButton && !isPortal"
          icon="ri:refresh-line"
          class="!ml-3 refresh-btn max-sm:!hidden"
          :style="{ marginLeft: !isLeftMenu ? '10px' : '0' }"
          @click="reload"
        />

        <ArtBreadcrumb
          v-if="
            (shouldShowBreadcrumb && isLeftMenu && !isPortal) ||
            (shouldShowBreadcrumb && isDualMenu && !isPortal)
          "
        />

        <ArtHorizontalMenu v-if="isTopMenu && !isPortal" :list="menuList" />

        <ArtMixedMenu v-if="isTopLeftMenu && !isPortal" :list="menuList" />
      </div>

      <div class="flex-c gap-2.5">
        <div
          v-if="shouldShowGlobalSearch"
          class="flex-cb w-40 h-9 px-2.5 c-p border border-g-400 rounded-custom-sm max-md:!hidden"
          @click="openSearchDialog"
        >
          <div class="flex-c">
            <ArtSvgIcon icon="ri:search-line" class="text-sm text-g-500" />
            <span class="ml-1 text-xs font-normal text-g-500">{{ $t('topBar.search.title') }}</span>
          </div>
          <div class="flex-c h-5 px-1.5 text-g-500/80 border border-g-400 rounded">
            <ArtSvgIcon v-if="isWindows" icon="vaadin:ctrl-a" class="text-sm" />
            <ArtSvgIcon v-else icon="ri:command-fill" class="text-xs" />
            <span class="ml-0.5 text-xs">k</span>
          </div>
        </div>

        <ElTooltip
          v-if="!isPortal && currentPageGuide"
          content="Hướng dẫn sử dụng trang này"
          placement="bottom"
        >
          <button
            type="button"
            class="ml-2.5 inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-semibold border cursor-pointer transition-all"
            :class="
              isPageGuideOpen
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/15'
            "
            :aria-expanded="isPageGuideOpen"
            @click="togglePageGuide"
          >
            <ArtSvgIcon icon="ri:book-open-line" class="text-sm" />
            <span>HDSD</span>
          </button>
        </ElTooltip>

        <ArtIconButton
          v-if="shouldShowFullscreen"
          :icon="isFullscreen ? 'ri:fullscreen-exit-line' : 'ri:fullscreen-fill'"
          :class="[!isFullscreen ? 'full-screen-btn' : 'exit-full-screen-btn', 'ml-3']"
          class="max-md:!hidden"
          @click="toggleFullScreen"
        />

        <ElDropdown
          @command="changeLanguage"
          popper-class="langDropDownStyle"
          v-if="shouldShowLanguage"
        >
          <ArtIconButton icon="ri:translate-2" class="language-btn text-[19px]" />
          <template #dropdown>
            <ElDropdownMenu>
              <div v-for="item in languageOptions" :key="item.category" class="lang-btn-item">
                <ElDropdownItem
                  :command="item.category"
                  :class="{ 'is-selected': locale === item.category }"
                >
                  <span class="menu-txt">{{ item.lang }}</span>
                  <ArtSvgIcon icon="ri:check-fill" v-if="locale === item.category" />
                </ElDropdownItem>
              </div>
            </ElDropdownMenu>
          </template>
        </ElDropdown>

        <ArtIconButton
          v-if="shouldShowNotification"
          icon="ri:notification-2-line"
          class="notice-button relative"
          @click="visibleNotice"
        >
          <div class="absolute top-2 right-2 size-1.5 !bg-danger rounded-full"></div>
        </ArtIconButton>

        <ArtIconButton
          v-if="shouldShowChat"
          icon="ri:message-3-line"
          class="chat-button relative"
          @click="openChat"
        >
          <div class="breathing-dot absolute top-2 right-2 size-1.5 !bg-success rounded-full"></div>
        </ArtIconButton>

        <div v-if="shouldShowSettings">
          <div class="flex-cc">
            <ArtIconButton icon="ri:settings-line" class="setting-btn" @click="openSetting" />
          </div>
        </div>

        <ArtIconButton
          v-if="shouldShowThemeToggle"
          @click="themeAnimation"
          :icon="isDark ? 'ri:sun-fill' : 'ri:moon-line'"
        />

        <ArtUserMenu />
      </div>
    </div>

    <ArtNotification v-model:value="showNotice" ref="notice" />
  </div>
</template>

<style lang="scss" scoped>
@keyframes rotate180 {
  0% {
    transform: rotate(0);
  }

  100% {
    transform: rotate(180deg);
  }
}

@keyframes shake {
  0% {
    transform: rotate(0);
  }

  25% {
    transform: rotate(-5deg);
  }

  50% {
    transform: rotate(5deg);
  }

  75% {
    transform: rotate(-5deg);
  }

  100% {
    transform: rotate(0);
  }
}

@keyframes expand {
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.1);
  }

  100% {
    transform: scale(1);
  }
}

@keyframes shrink {
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(0.9);
  }

  100% {
    transform: scale(1);
  }
}

@keyframes moveUp {
  0% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-3px);
  }

  100% {
    transform: translateY(0);
  }
}

@keyframes breathing {
  0% {
    opacity: 0.4;
    transform: scale(0.9);
  }

  50% {
    opacity: 1;
    transform: scale(1.1);
  }

  100% {
    opacity: 0.4;
    transform: scale(0.9);
  }
}

.refresh-btn:hover :deep(.art-svg-icon) {
  animation: rotate180 0.5s;
}

.language-btn:hover :deep(.art-svg-icon) {
  animation: moveUp 0.4s;
}

.setting-btn:hover :deep(.art-svg-icon) {
  animation: rotate180 0.5s;
}

.full-screen-btn:hover :deep(.art-svg-icon) {
  animation: expand 0.6s forwards;
}

.exit-full-screen-btn:hover :deep(.art-svg-icon) {
  animation: shrink 0.6s forwards;
}

.notice-button:hover :deep(.art-svg-icon) {
  animation: shake 0.5s ease-in-out;
}

.chat-button:hover :deep(.art-svg-icon) {
  animation: shake 0.5s ease-in-out;
}

.breathing-dot {
  animation: breathing 1.5s ease-in-out infinite;
}

@media screen and (width <= 768px) {
  .logo2 {
    display: block !important;
  }
}

@media screen and (width <= 640px) {
  .btn-box {
    width: 40px;
  }
}
</style>
