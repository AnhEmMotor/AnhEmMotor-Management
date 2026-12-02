import { API_BASE_URL } from '@/config/endpoints';
import { refreshAccessToken } from '@/common/auth/refresh-token';
import type { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import axios from 'axios';
import { useUserStore } from '@/application/store/user';
import { ApiStatus } from './status';
import { HttpError, handleError, showError, showSuccess } from './error';
import i18n, { $t } from '@/i18n';
import type { BaseResponse } from '@/types';

const REQUEST_TIMEOUT = 60000;
const LOGOUT_DELAY = 500;
const MAX_RETRIES = 0;
const RETRY_DELAY = 1000;
const UNAUTHORIZED_DEBOUNCE_TIME = 3000;

let isUnauthorizedErrorShown = false;
let unauthorizedTimer: NodeJS.Timeout | null = null;

interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
  showErrorMessage?: boolean;
  showSuccessMessage?: boolean;
  paramsAsQuery?: boolean;
}

const { VITE_WITH_CREDENTIALS } = import.meta.env;
const baseUrl = API_BASE_URL;

const axiosInstance = axios.create({
  baseURL: baseUrl,
  timeout: REQUEST_TIMEOUT,
  withCredentials: VITE_WITH_CREDENTIALS !== 'false',
  validateStatus: (status) => status >= 200 && status < 300,
  transformResponse: [
    (data, headers) => {
      const contentType = headers['content-type'] as string;
      if (contentType?.includes('application/json')) {
        try {
          return JSON.parse(data);
        } catch {
          return data;
        }
      }
      return data;
    },
  ],
});

axiosInstance.interceptors.request.use(
  (request: InternalAxiosRequestConfig) => {
    const userStore = useUserStore();
    let token = userStore.accessToken;
    if (!token) {
      token =
        localStorage.getItem('auth_token') ||
        (() => {
          const userData = localStorage.getItem('user');
          if (userData) {
            try {
              return JSON.parse(userData).accessToken;
            } catch {
              return null;
            }
          }
          return null;
        })();
    }

    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`);
    }

    request.headers.set('Accept-Language', i18n.global.locale.value);

    if (request.data && !(request.data instanceof FormData) && !request.headers['Content-Type']) {
      request.headers.set('Content-Type', 'application/json');
      request.data = JSON.stringify(request.data);
    }

    return request;
  },
  (error) => {
    showError(createHttpError($t('httpMsg.requestConfigError'), ApiStatus.error));
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    const { status, data } = response;

    if (data && typeof data.code === 'number') {
      if (data.code === ApiStatus.success) return response;
      if (data.code === ApiStatus.unauthorized) handleUnauthorizedError(data.msg);
      throw createHttpError(data.msg || $t('httpMsg.requestFailed'), data.code);
    }

    if (status >= 200 && status < 300) {
      response.data = {
        code: ApiStatus.success,
        msg: 'success',
        data: data,
      };
      return response;
    }

    return response;
  },
  async (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const { response } = error;
    if (response) {
      const { status, data } = response;
      let backendMsg: string | undefined;

      if (status === ApiStatus.unauthorized) {
        const originalRequest = error.config as ExtendedAxiosRequestConfig & {
          _retry?: boolean;
        };

        if (
          originalRequest &&
          !originalRequest._retry &&
          !/^\/(?:api\/v1\/)?auth\//i.test(originalRequest.url || '')
        ) {
          originalRequest._retry = true;
          const userStore = useUserStore();
          const previousToken = userStore.accessToken;

          try {
            const newAccessToken = await refreshAccessToken();
            if (
              originalRequest.signal?.aborted ||
              (userStore.accessToken !== previousToken && userStore.accessToken !== newAccessToken)
            ) {
              return Promise.reject(new axios.CanceledError());
            }
            if (newAccessToken) {
              userStore.setToken(newAccessToken);
              originalRequest.headers = originalRequest.headers || {};
              originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
              return axiosInstance(originalRequest);
            } else {
              throw new Error('No token returned');
            }
          } catch (err) {
            if (userStore.accessToken !== previousToken) {
              return Promise.reject(new axios.CanceledError());
            }
            backendMsg =
              data?.errors?.[0]?.message ||
              data?.Message ||
              data?.msg ||
              data?.message ||
              'Truy cập không được phép, vui lòng đăng nhập lại';
            handleUnauthorizedError(backendMsg);
            return Promise.reject(err);
          }
        } else {
          backendMsg =
            data?.errors?.[0]?.message ||
            data?.Message ||
            data?.msg ||
            data?.message ||
            'Truy cập không được phép, vui lòng đăng nhập lại';
          handleUnauthorizedError(backendMsg);
        }
      }

      if (!backendMsg && data?.errors) {
        if (Array.isArray(data.errors)) {
          backendMsg = data.errors
            .map((e: any) => e.message || e.Message || JSON.stringify(e))
            .join(', ');
        } else if (typeof data.errors === 'object') {
          backendMsg = Object.values(data.errors).flat().join(', ');
        }
      }

      if (!backendMsg) {
        if (typeof data === 'string' && data.trim()) {
          backendMsg = data;
        } else if (data && typeof data === 'object') {
          if (data.message && typeof data.message === 'string') {
            backendMsg = data.message;
          } else if (data.Message && typeof data.Message === 'string') {
            backendMsg = data.Message;
          } else if (data.msg && typeof data.msg === 'string') {
            backendMsg = data.msg;
          } else if (data.error && typeof data.error === 'string') {
            backendMsg = data.error;
          } else if (data.title && typeof data.title === 'string') {
            backendMsg = data.title;
          }
        }
      }

      if (backendMsg) {
        return Promise.reject(new HttpError(backendMsg, status, { data }));
      }
    }
    return Promise.reject(handleError(error));
  }
);

function createHttpError(message: string, code: number) {
  return new HttpError(message, code);
}

function handleUnauthorizedError(message?: string): never {
  const error = createHttpError(message || $t('httpMsg.unauthorized'), ApiStatus.unauthorized);

  if (!isUnauthorizedErrorShown) {
    isUnauthorizedErrorShown = true;
    logOut();

    unauthorizedTimer = setTimeout(resetUnauthorizedError, UNAUTHORIZED_DEBOUNCE_TIME);

    showError(error, true);
    throw error;
  }

  throw error;
}

function resetUnauthorizedError() {
  isUnauthorizedErrorShown = false;
  if (unauthorizedTimer) clearTimeout(unauthorizedTimer);
  unauthorizedTimer = null;
}

function logOut() {
  setTimeout(() => {
    useUserStore().logOut();
  }, LOGOUT_DELAY);
}

function shouldRetry(statusCode: number) {
  return [
    ApiStatus.requestTimeout,
    ApiStatus.internalServerError,
    ApiStatus.badGateway,
    ApiStatus.serviceUnavailable,
    ApiStatus.gatewayTimeout,
  ].includes(statusCode);
}

async function retryRequest<T>(
  config: ExtendedAxiosRequestConfig,
  retries: number = MAX_RETRIES
): Promise<T> {
  try {
    return await request<T>(config);
  } catch (error) {
    if (retries > 0 && error instanceof HttpError && shouldRetry(error.code)) {
      await delay(RETRY_DELAY);
      return retryRequest<T>(config, retries - 1);
    }
    throw error;
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request<T = any>(config: ExtendedAxiosRequestConfig): Promise<T> {
  if (
    ['POST', 'PUT'].includes(config.method?.toUpperCase() || '') &&
    config.params &&
    !config.paramsAsQuery &&
    !config.data
  ) {
    config.data = config.params;
    config.params = undefined;
  }

  try {
    const res = await axiosInstance.request<BaseResponse<T>>(config);

    if (config.showSuccessMessage && res.data.msg) {
      showSuccess(res.data.msg);
    }

    return res.data.data as T;
  } catch (error) {
    if (error instanceof HttpError && error.code !== ApiStatus.unauthorized) {
      const showMsg = config.showErrorMessage !== false;
      showError(error, showMsg);
    }
    return Promise.reject(error);
  }
}

const api = {
  get<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'GET' });
  },
  post<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'POST' });
  },
  put<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'PUT' });
  },
  patch<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'PATCH' });
  },
  del<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'DELETE' });
  },
  request<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>(config);
  },
};

export default api;
