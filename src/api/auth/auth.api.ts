import request from '@/common/utils/http';

export function fetchLogin(params: Api.Auth.LoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/api/v1/auth/login/for-manager',
    params,
  });
}

export function fetchGoogleLogin(params: Api.Auth.GoogleLoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/api/v1/auth/google',
    params,
  });
}

export function fetchFacebookLogin(params: Api.Auth.FacebookLoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/api/v1/auth/facebook',
    params,
  });
}

export function fetchExternalAuthConfig() {
  return request.get<Api.Auth.ExternalAuthConfigResponse>({
    url: '/api/v1/auth/external-config',
  });
}

export function fetchGetUserInfo() {
  return request.get<any>({
    url: '/api/v1/user/me',
  });
}

export function fetchForgotPassword(params: { email: string }) {
  return request.post<unknown>({
    url: '/api/v1/auth/forgot-password',
    params,
  });
}

export function fetchResetPassword(params: { email: string; token: string; newPassword: string }) {
  return request.post<unknown>({
    url: '/api/v1/auth/reset-password',
    params,
  });
}
