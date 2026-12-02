import { ElNotification } from 'element-plus';
import { isAxiosError, isCancel } from 'axios';
import { ApiStatus } from './status';
import { $t } from '@/i18n';
import { playErrorSound, playSuccessSound } from '@/common/utils/ui/notification-sound';

export interface ErrorResponse {
  code: number;
  msg: string;
  data?: unknown;
}

export interface ErrorLogData {
  code: number;
  message: string;
  data?: unknown;
  timestamp: string;
  url?: string;
  method?: string;
  stack?: string;
}

export class HttpError extends Error {
  public readonly code: number;
  public readonly data?: unknown;
  public readonly timestamp: string;
  public readonly url?: string;
  public readonly method?: string;

  constructor(
    message: string,
    code: number,
    options?: {
      data?: unknown;
      url?: string;
      method?: string;
    }
  ) {
    super(message);
    this.name = 'HttpError';
    this.code = code;
    this.data = options?.data;
    this.timestamp = new Date().toISOString();
    this.url = options?.url;
    this.method = options?.method;
  }

  public toLogData(): ErrorLogData {
    return {
      code: this.code,
      message: this.message,
      data: this.data,
      timestamp: this.timestamp,
      url: this.url,
      method: this.method,
      stack: this.stack,
    };
  }
}

const getErrorMessage = (status: number): string => {
  const errorMap: Record<number, string> = {
    [ApiStatus.error]: 'httpMsg.requestFailed',
    [ApiStatus.unauthorized]: 'httpMsg.unauthorized',
    [ApiStatus.forbidden]: 'httpMsg.forbidden',
    [ApiStatus.notFound]: 'httpMsg.notFound',
    [ApiStatus.methodNotAllowed]: 'httpMsg.methodNotAllowed',
    [ApiStatus.requestTimeout]: 'httpMsg.requestTimeout',
    [ApiStatus.internalServerError]: 'httpMsg.internalServerError',
    [ApiStatus.badGateway]: 'httpMsg.badGateway',
    [ApiStatus.serviceUnavailable]: 'httpMsg.serviceUnavailable',
    [ApiStatus.gatewayTimeout]: 'httpMsg.gatewayTimeout',
  };

  return $t(errorMap[status] || 'httpMsg.internalServerError');
};

export function handleError(error: unknown): never {
  if (isCancel(error)) throw error;
  if (!isAxiosError<unknown>(error)) {
    throw new HttpError($t('httpMsg.requestFailed'), ApiStatus.error);
  }

  const statusCode = error.response?.status;
  const rawData = error.response?.data;
  let backendMsg: string | undefined;
  if (typeof rawData === 'string' && rawData.trim()) {
    backendMsg = rawData;
  } else if (typeof rawData === 'object' && rawData !== null) {
    const payload = rawData as Record<string, unknown>;
    for (const key of ['message', 'Message', 'msg', 'error', 'title']) {
      if (typeof payload[key] === 'string' && payload[key]) {
        backendMsg = payload[key];
        break;
      }
    }
  }
  const errorMessage = backendMsg || error.message;
  const requestConfig = error.config;

  if (!error.response) {
    throw new HttpError($t('httpMsg.networkError'), ApiStatus.error, {
      url: requestConfig?.url,
      method: requestConfig?.method?.toUpperCase(),
    });
  }

  const message =
    backendMsg ||
    (statusCode ? getErrorMessage(statusCode) : errorMessage || $t('httpMsg.requestFailed'));
  throw new HttpError(message, statusCode || ApiStatus.error, {
    data: error.response.data,
    url: requestConfig?.url,
    method: requestConfig?.method?.toUpperCase(),
  });
}

export function showError(error: HttpError, showMessage: boolean = true): void {
  if (showMessage) {
    playErrorSound();
    ElNotification({
      title:
        error.code === ApiStatus.unauthorized ? $t('common.tips') : $t('httpMsg.requestFailed'),
      message: error.message,
      type: 'error',
      position: 'top-right',
    });
  }
}

export function showSuccess(message: string, showMessage: boolean = true): void {
  if (showMessage) {
    playSuccessSound();
    ElNotification({
      title: $t('common.tips'),
      message: message,
      type: 'success',
      position: 'top-right',
    });
  }
}

export const isHttpError = (error: unknown): error is HttpError => {
  return error instanceof HttpError;
};
