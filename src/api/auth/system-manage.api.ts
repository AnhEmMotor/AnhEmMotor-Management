import request from '@/common/utils/http';

export function fetchGetUserList(params: {
  Page?: number;
  PageSize?: number;
  Filters?: string;
  Sorts?: string;
}): Promise<Api.Common.PaginatedResponse<any>> {
  return request.get<Api.Common.PaginatedResponse<any>>({
    url: '/UserManager/GetAllUsers',
    params,
  });
}

export function fetchCreateUser(data: {
  username?: string;
  email?: string;
  password?: string;
  fullName?: string;
  phoneNumber?: string;
  gender?: string;
  roleNames?: string[];
  status?: string;
}) {
  return request.post<any>({
    url: '/UserManager/CreateUser',
    data,
  });
}

export function fetchUpdateUser(
  userId: string,
  data: {
    fullName?: string;
    gender?: string;
    phoneNumber?: string;
    dateOfBirth?: string;
  }
) {
  return request.put<any>({
    url: `/UserManager/UpdateUser?userId=${encodeURIComponent(userId)}`,
    data,
  });
}

export function fetchAssignUserRoles(userId: string, roleIds: string[]) {
  return request.post<any>({
    url: `/UserManager/AssignRoles?userId=${encodeURIComponent(userId)}`,
    data: { roleIds },
  });
}

const USER_STATUS_MAP: Record<string, number> = {
  banned: 0,
  active: 1,
};

export function fetchChangeUserStatus(userId: string, status: number | string) {
  const numericStatus =
    typeof status === 'number' ? status : (USER_STATUS_MAP[(status ?? '').toLowerCase()] ?? 1);
  return request.request<any>({
    url: '/UserManager/ChangeUserStatus',
    method: 'PATCH',
    params: { userId, status: numericStatus },
  });
}

export function fetchDeleteUser(userId: string) {
  return request.del<any>({
    url: `/UserManager/DeleteUser?userId=${encodeURIComponent(userId)}`,
  });
}

export function fetchChangeUserPassword(userId: string, newPassword: string) {
  return request.post<any>({
    url: `/UserManager/ChangePassword?userId=${encodeURIComponent(userId)}`,
    data: { newPassword },
  });
}

export function fetchGetRoleList(params: {
  Page?: number;
  PageSize?: number;
  Filters?: string;
  Sorts?: string;
}): Promise<Api.Common.PaginatedResponse<any>> {
  return request.get<Api.Common.PaginatedResponse<any>>({
    url: '/Permission/GetAllRoles',
    params,
  });
}

export function fetchGetAllPermissions() {
  return request.get<any[]>({
    url: '/Permission/GetAllPermissions',
  });
}

export function fetchGetPermissionStructure() {
  return request.get<{
    groups: Record<string, string[]>;
    conflicts: Record<string, string[]>;
    dependencies: Record<string, string[]>;
    metadata: Array<{ id: string; name: string; description: string }>;
  }>({
    url: '/Permission/GetPermissionStructure',
  });
}

export function fetchGetRolePermissions(roleId: string) {
  return request.get<string[]>({
    url: `/Permission/GetRolePermissions?roleId=${encodeURIComponent(roleId)}`,
  });
}

export function fetchCreateRole(data: {
  roleName: string;
  description: string;
  permissions: string[];
}) {
  return request.post<any>({
    url: '/Permission/CreateRole',
    data,
  });
}

export function fetchUpdateRole(
  roleId: string,
  data: {
    roleName: string;
    description: string;
    permissions: string[];
  }
) {
  return request.put<any>({
    url: `/Permission/UpdateRole?roleId=${encodeURIComponent(roleId)}`,
    data,
  });
}

export function fetchDeleteRole(roleId: string) {
  return request.del<any>({
    url: `/Permission/DeleteRole?roleId=${encodeURIComponent(roleId)}`,
  });
}

export function fetchGetMenuList() {
  return request.get<any[]>({
    url: '/api/v3/system/menus',
  });
}

export function fetchGetUserById(userId: string) {
  return request.get<any>({
    url: `/UserManager/GetUserById?userId=${encodeURIComponent(userId)}`,
  });
}
