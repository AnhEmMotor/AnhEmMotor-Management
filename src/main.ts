import App from './App.vue';
import axios from 'axios';
import { isAccessTokenExpiring } from '@/common/auth/token-expiry';
import { createApp } from 'vue';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createPinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate';
import { initRouter } from './router';
import i18n from './i18n';
import '@styles/core/tailwind.css';
import '@styles/index.scss';
import { setupGlobDirectives } from './directives';
import { setupErrorHandle } from '@/common/utils/sys/error-handle';
import { StorageKeyManager } from '@/common/utils/storage/storage-key-manager';
import { refreshAccessToken } from '@/common/auth/refresh-token';
import { queryClient } from '@/plugins/query';
import { useUserStore } from '@/application/store/user';
import { installEChartsThemeSync } from '@/common/utils/ui/echarts-theme';
import { installNotificationSoundHooks } from '@/common/utils/ui/notification-sound';

async function bootstrap() {
  const app = createApp(App);
  const pinia = createPinia();
  const storageKeyManager = new StorageKeyManager();

  pinia.use(
    createPersistedState({
      key: (storeId: string) => storageKeyManager.getStorageKey(storeId),
      storage: localStorage,
      serializer: {
        serialize: JSON.stringify,
        deserialize: JSON.parse,
      },
    })
  );

  app.use(pinia);

  await refreshTokenOnStartup();

  initRouter(app);
  setupGlobDirectives(app);
  setupErrorHandle(app);
  app.use(VueQueryPlugin, { queryClient });
  app.use(i18n);
  installEChartsThemeSync();
  installNotificationSoundHooks();
  app.mount('#app');
}

async function refreshTokenOnStartup() {
  const userStore = useUserStore();
  const previousToken = userStore.accessToken;
  if (!previousToken || !isAccessTokenExpiring(previousToken)) return;

  try {
    const newAccessToken = await refreshAccessToken();
    if (userStore.accessToken === previousToken) {
      userStore.setToken(newAccessToken);
    }
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      userStore.accessToken === previousToken
    ) {
      // Bootstrap runs before router installation; clear the session without navigating yet.
      userStore.setToken('');
      userStore.setLoginStatus(false);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    }
  }
}

bootstrap();
