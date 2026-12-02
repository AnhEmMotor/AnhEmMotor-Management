import request from '@/common/utils/http';

export function fetchLogin(params: Api.Auth.LoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/Auth/LoginForManager',
    params,
  });
}

export function fetchGoogleLogin(params: Api.Auth.GoogleLoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/Auth/GoogleLogin',
    params,
  });
}

export function fetchFacebookLogin(params: Api.Auth.FacebookLoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/Auth/FacebookLogin',
    params,
  });
}

export function fetchExternalAuthConfig() {
  return request.get<Api.Auth.ExternalAuthConfigResponse>({
    url: '/Auth/GetExternalAuthConfig',
  });
}

export function fetchGetUserInfo() {
  return request.get<any>({
    url: '/User/GetCurrentUser',
  });
}

export function fetchForgotPassword(params: { email: string }) {
  return request.post<unknown>({
    url: '/Auth/ForgotPassword',
    params,
  });
}

export function fetchResetPassword(params: { email: string; token: string; newPassword: string }) {
  return request.post<unknown>({
    url: '/Auth/ResetPassword',
    params,
  });
}
