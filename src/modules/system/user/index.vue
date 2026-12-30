<script setup lang="ts">
import { ElMessageBox } from 'element-plus';
import { useTable } from '@/common/composables/useTable';
import { fetchGetUserList, fetchDeleteUser, fetchChangeUserStatus, fetchGetRoleList } from '@/api/auth';
import { useQuery } from '@tanstack/vue-query';
import { useAuth } from '@/common/composables/useAuth';
import { Permissions } from '@/domain/constants/permissions.ts';
import { formatRoleLabel } from '../utils/role-label';
import UserDialog from './modules/user-dialog.vue';
import UserPasswordDialog from './modules/user-password-dialog.vue';
import UserDetailPanel from './modules/user-detail-panel.vue';

defineOptions({ name: 'User' });

const { hasAuth } = useAuth();

const viewMode = ref<'list' | 'detail'>('list');
const dialogVisible = ref(false);
const passwordDialogVisible = ref(false);
const dialogType = ref<'add' | 'edit'>('add');
const currentUserData = ref<any>(undefined);

const filterStatus = ref<string>('');
const filterGender = ref<string>('');
const quickSearch = ref<string>('');
const selectedRows = ref<any[]>([]);

const { data: roleRes } = useQuery({
  queryKey: ['roles-list-all'],
  queryFn: () => fetchGetRoleList({ Page: 1, PageSize: 100 }),
});

const availableRoles = computed(() => {
  const res = roleRes.value as any;
  if (!res) return [];
  if (Array.isArray(res)) return res;
  return res.items || res.records || res.data || [];
});

const {
  data,
  loading,
  pagination,
  getData,
  replaceSearchParams,
  handleSizeChange,
  handleCurrentChange,
  refreshData,
} = useTable({
  core: {
    apiFn: fetchGetUserList,
    paginationKey: {
      current: 'Page',
      size: 'PageSize',
    },
    apiParams: {
      Page: 1,
      PageSize: 20,
    },
    columnsFactory: () => [
      { prop: 'userName', label: 'Tài khoản' },
      { prop: 'fullName', label: 'Họ và tên' },
    ],
  },
});

const filteredRows = computed(() => {
  const rows = data.value || [];
  const keyword = quickSearch.value.trim().toLowerCase();
  if (!keyword) return rows;
  return rows.filter((row: any) =>
    [row.userName, row.fullName, row.phoneNumber, row.email]
      .filter(Boolean)
      .some((val) => String(val).toLowerCase().includes(keyword))
  );
});

const paginationSummary = computed(() => {
  const total = pagination.total || 0;
  if (total === 0) return 'Hiển thị 0 tới 0 của 0 dữ liệu';
  const start = (pagination.current - 1) * pagination.size + 1;
  const end = Math.min(pagination.current * pagination.size, total);
  return `Hiển thị ${start} tới ${end} của ${total} dữ liệu`;
});

const resolveRoleNames = (roles: string[] = []): string[] => {
  return roles.map((val) => {
    const target = String(val || '').toLowerCase();
    const matched = availableRoles.value.find(
      (r: any) =>
        String(r.id || '').toLowerCase() === target ||
        String(r.name || '').toLowerCase() === target
    );
    return matched ? formatRoleLabel(matched.name) : formatRoleLabel(val);
  });
};

const formatGender = (gender?: string) => {
  if (gender === 'Male') return 'Nam';
  if (gender === 'Female') return 'Nữ';
  if (gender === 'Other') return 'Khác';
  return '—';
};

const getInitials = (row: any) => {
  const name = String(row.fullName || row.userName || 'U').trim();
  const parts = name.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const handleSelectionChange = (rows: any[]) => {
  selectedRows.value = rows;
};

const handleBulkStatus = (nextStatus: 'Active' | 'Banned') => {
  if (!selectedRows.value.length) {
    ElMessage.warning('Vui lòng chọn ít nhất một tài khoản');
    return;
  }
  const actionLabel = nextStatus === 'Active' ? 'mở khóa' : 'khóa';
  ElMessageBox.confirm(
    `Bạn chắc chắn muốn ${actionLabel} ${selectedRows.value.length} tài khoản đã chọn?`,
    'Xác nhận thao tác hàng loạt',
    {
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
      type: 'warning',
    }
  )
    .then(async () => {
      await Promise.all(
        selectedRows.value.map((row) => fetchChangeUserStatus(row.id, nextStatus))
      );
      ElMessage.success(`Đã ${actionLabel} ${selectedRows.value.length} tài khoản thành công`);
      selectedRows.value = [];
      await syncCurrentUserAfterRefresh();
    })
    .catch(() => {});
};

const handleSearch = () => {
  const filters: string[] = [];
  if (filterStatus.value) {
    filters.push(`Status==${filterStatus.value}`);
  }
  if (filterGender.value) {
    filters.push(`Gender==${filterGender.value}`);
  }
  replaceSearchParams({
    Filters: filters.join(',') || undefined,
  });
  getData();
};

const handleReset = () => {
  filterStatus.value = '';
  filterGender.value = '';
  quickSearch.value = '';
  replaceSearchParams({
    Filters: undefined,
  });
  getData();
};

const showDialog = (type: 'add' | 'edit', row?: any) => {
  dialogType.value = type;
  currentUserData.value = row;
  dialogVisible.value = true;
};

const openDetailPanel = (row: any) => {
  currentUserData.value = row;
  viewMode.value = 'detail';
};

const closeDetailPanel = () => {
  viewMode.value = 'list';
};

const openPasswordDialog = (row: any) => {
  currentUserData.value = row;
  passwordDialogVisible.value = true;
};

const handleRowCommand = (command: string, row: any) => {
  switch (command) {
    case 'detail':
      openDetailPanel(row);
      break;
    case 'edit':
      showDialog('edit', row);
      break;
    case 'password':
      openPasswordDialog(row);
      break;
    case 'toggle':
      toggleStatus(row);
      break;
    case 'delete':
      deleteUser(row);
      break;
  }
};

const syncCurrentUserAfterRefresh = async () => {
  await refreshData();
  if (viewMode.value === 'detail' && currentUserData.value?.id) {
    const updated = (data.value || []).find((u: any) => u.id === currentUserData.value.id);
    if (updated) {
      currentUserData.value = updated;
    }
  }
};

const toggleStatus = (row: any) => {
  const isActive = row.status === 'Active';
  const nextStatus = isActive ? 'Banned' : 'Active';
  const actionLabel = isActive ? 'khóa' : 'mở khóa';

  ElMessageBox.confirm(
    `Bạn chắc chắn muốn ${actionLabel} tài khoản "${row.fullName || row.userName}"?`,
    'Xác nhận thay đổi trạng thái',
    {
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
      type: 'warning',
    }
  )
    .then(async () => {
      await fetchChangeUserStatus(row.id, nextStatus);
      ElMessage.success(`Đã ${actionLabel} tài khoản thành công`);
      await syncCurrentUserAfterRefresh();
    })
    .catch(() => {});
};

const deleteUser = (row: any) => {
  ElMessageBox.confirm(
    `Bạn chắc chắn muốn xóa tài khoản "${row.fullName || row.userName}"? Hành động này không thể khôi phục!`,
    'Xác nhận xóa tài khoản',
    {
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
      type: 'warning',
    }
  )
    .then(async () => {
      await fetchDeleteUser(row.id);
      ElMessage.success('Xóa tài khoản thành công');
      if (viewMode.value === 'detail' && currentUserData.value?.id === row.id) {
        viewMode.value = 'list';
      }
      refreshData();
    })
    .catch(() => {});
};
</script>

<template>
  <div :class="['resp-page animate__animated animate__fadeIn', { 'art-full-height': viewMode === 'list' }]">
    <!-- first_view: Bộ lọc + Danh sách tài khoản -->
    <template v-if="viewMode === 'list'">
      <ElCard shadow="never" class="standard-list-card">
        <div class="filter-bar">
          <div class="filter-bar__left">
            <div class="filter-field">
              <span class="filter-field__label">Trạng thái</span>
              <ElSelect
                v-model="filterStatus"
                clearable
                placeholder="-- Tất cả --"
                class="filter-field__control"
              >
                <ElOption label="Hoạt động" value="Active" />
                <ElOption label="Bị khóa" value="Banned" />
              </ElSelect>
            </div>

            <div class="filter-field">
              <span class="filter-field__label">Giới tính</span>
              <ElSelect
                v-model="filterGender"
                clearable
                placeholder="-- Tất cả --"
                class="filter-field__control"
              >
                <ElOption label="Nam" value="Male" />
                <ElOption label="Nữ" value="Female" />
                <ElOption label="Khác" value="Other" />
              </ElSelect>
            </div>
          </div>

          <div class="filter-bar__right">
            <ElButton type="primary" @click="handleSearch">
              <ArtSvgIcon icon="ri:search-line" class="mr-1" />
              Tìm
            </ElButton>
            <ElButton @click="handleReset">
              <ArtSvgIcon icon="ri:refresh-line" class="mr-1" />
              Tải lại
            </ElButton>
            <ElButton
              v-auth="Permissions.Admin.UserManagement.Create"
              type="primary"
              @click="showDialog('add')"
            >
              <ArtSvgIcon icon="ri:user-add-line" class="mr-1" />
              Thêm tài khoản
            </ElButton>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-toolbar__size">
            <span>Hiển thị</span>
            <ElSelect
              :model-value="pagination.size"
              class="table-toolbar__size-select"
              @change="(val: number) => handleSizeChange(val)"
            >
              <ElOption :value="10" label="10" />
              <ElOption :value="20" label="20" />
              <ElOption :value="50" label="50" />
              <ElOption :value="100" label="100" />
            </ElSelect>
            <span>dữ liệu</span>

            <ElDropdown
              v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
              trigger="click"
              class="ml-2"
              @command="(cmd: 'Active' | 'Banned') => handleBulkStatus(cmd)"
            >
              <ElButton size="small" plain :disabled="selectedRows.length === 0">
                Hành động
                <span v-if="selectedRows.length > 0" class="ml-1">
                  ({{ selectedRows.length }})
                </span>
                <ArtSvgIcon icon="ri:arrow-down-s-line" class="ml-1" />
              </ElButton>
              <template #dropdown>
                <ElDropdownMenu>
                  <ElDropdownItem command="Active">
                    <ArtSvgIcon icon="ri:lock-unlock-line" class="mr-2" />
                    Mở khóa
                  </ElDropdownItem>
                  <ElDropdownItem command="Banned">
                    <ArtSvgIcon icon="ri:lock-2-line" class="mr-2" />
                    Khóa
                  </ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
          </div>

          <div class="table-toolbar__search">
            <span>Tìm kiếm:</span>
            <ElInput
              v-model="quickSearch"
              placeholder="Tài khoản, họ tên, SĐT, email..."
              clearable
              class="table-toolbar__search-input"
            >
              <template #prefix>
                <ArtSvgIcon icon="ri:search-line" />
              </template>
            </ElInput>
          </div>
        </div>

        <ElTable
          v-loading="loading"
          :data="filteredRows"
          border
          stripe
          class="w-full"
          @selection-change="handleSelectionChange"
        >
          <ElTableColumn type="selection" width="46" align="center" />

          <ElTableColumn label="Hành động" width="130" align="center">
            <template #default="{ row }">
              <ElDropdown trigger="click" @command="(cmd: string) => handleRowCommand(cmd, row)">
                <ElButton size="small" plain>
                  Hành động
                  <ArtSvgIcon icon="ri:arrow-down-s-line" class="ml-1" />
                </ElButton>
                <template #dropdown>
                  <ElDropdownMenu>
                    <ElDropdownItem command="detail">
                      <ArtSvgIcon icon="ri:shield-keyhole-line" class="mr-2" />
                      Xem quyền
                    </ElDropdownItem>
                    <ElDropdownItem
                      v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
                      command="edit"
                    >
                      <ArtSvgIcon icon="ri:edit-2-line" class="mr-2" />
                      Sửa
                    </ElDropdownItem>
                    <ElDropdownItem
                      v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
                      command="password"
                    >
                      <ArtSvgIcon icon="ri:key-2-line" class="mr-2" />
                      Reset mật khẩu
                    </ElDropdownItem>
                    <ElDropdownItem
                      v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
                      command="toggle"
                    >
                      <ArtSvgIcon
                        :icon="
                          row.status === 'Active' ? 'ri:lock-2-line' : 'ri:lock-unlock-line'
                        "
                        class="mr-2"
                      />
                      {{ row.status === 'Active' ? 'Khóa' : 'Mở khóa' }}
                    </ElDropdownItem>
                    <ElDropdownItem
                      v-if="hasAuth(Permissions.Admin.UserManagement.Delete)"
                      command="delete"
                      divided
                      class="text-[var(--el-color-danger)]"
                    >
                      <ArtSvgIcon icon="ri:delete-bin-4-line" class="mr-2" />
                      Xóa
                    </ElDropdownItem>
                  </ElDropdownMenu>
                </template>
              </ElDropdown>
            </template>
          </ElTableColumn>

          <ElTableColumn label="Thông tin" min-width="220">
            <template #default="{ row }">
              <button
                type="button"
                class="flex items-center gap-2.5 w-full text-left bg-transparent border-0 p-0 cursor-pointer group"
                @click="openDetailPanel(row)"
              >
                <div
                  class="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold bg-[var(--el-color-primary-light-9)] text-[var(--el-color-primary)] border border-[var(--el-color-primary-light-7)] overflow-hidden"
                >
                  <img
                    v-if="row.avatar"
                    :src="row.avatar"
                    alt="Avatar"
                    class="w-full h-full object-cover"
                  />
                  <span v-else>{{ getInitials(row) }}</span>
                </div>
                <div class="min-w-0 flex-1">
                  <div
                    class="text-sm font-semibold text-[var(--el-text-color-primary)] group-hover:text-[var(--el-color-primary)] truncate"
                  >
                    {{ row.fullName || row.userName }}
                  </div>
                  <div class="text-xs text-[var(--el-text-color-secondary)] truncate">
                    {{ row.phoneNumber || row.email || row.userName }}
                  </div>
                </div>
              </button>
            </template>
          </ElTableColumn>

          <ElTableColumn prop="userName" label="Tài khoản" min-width="210" show-overflow-tooltip>
            <template #default="{ row }">
              <button
                type="button"
                class="code-highlight bg-transparent border-0 p-0 cursor-pointer hover:underline text-left"
                @click="openDetailPanel(row)"
              >
                {{ row.userName }}
              </button>
            </template>
          </ElTableColumn>

          <ElTableColumn prop="fullName" label="Họ và tên" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="cell-standard font-medium">{{ row.fullName || '—' }}</span>
            </template>
          </ElTableColumn>

          <ElTableColumn prop="phoneNumber" label="SĐT" min-width="130">
            <template #default="{ row }">
              <span class="cell-standard">{{ row.phoneNumber || '—' }}</span>
            </template>
          </ElTableColumn>

          <ElTableColumn prop="email" label="Email" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="cell-standard">{{ row.email || '—' }}</span>
            </template>
          </ElTableColumn>

          <ElTableColumn prop="gender" label="Giới tính" width="110" align="center">
            <template #default="{ row }">
              <span class="cell-standard">{{ formatGender(row.gender) }}</span>
            </template>
          </ElTableColumn>

          <ElTableColumn label="Vai trò" min-width="160">
            <template #default="{ row }">
              <div class="flex flex-wrap gap-1">
                <ElTag
                  v-for="roleName in resolveRoleNames(row.roles)"
                  :key="roleName"
                  size="small"
                  type="info"
                  effect="plain"
                >
                  {{ roleName }}
                </ElTag>
                <span v-if="!row.roles?.length" class="cell-standard">—</span>
              </div>
            </template>
          </ElTableColumn>

          <ElTableColumn prop="status" label="Trạng thái" width="130" align="center">
            <template #default="{ row }">
              <ElTag
                size="small"
                :class="
                  row.status === 'Active'
                    ? '!bg-emerald-50 !text-emerald-700 !border-emerald-300 font-semibold'
                    : '!bg-red-50 !text-red-700 !border-red-300 font-semibold'
                "
              >
                {{ row.status === 'Active' ? 'Hoạt động' : 'Bị khóa' }}
              </ElTag>
            </template>
          </ElTableColumn>
        </ElTable>

        <div class="pagination-bar">
          <div class="pagination-summary">{{ paginationSummary }}</div>
          <ElPagination
            background
            layout="prev, pager, next"
            :current-page="pagination.current"
            :page-size="pagination.size"
            :total="pagination.total"
            @current-change="handleCurrentChange"
          />
        </div>
      </ElCard>
    </template>

    <!-- second_view: Chi tiết tài khoản & Phân quyền vai trò -->
    <UserDetailPanel
      v-else
      :user-data="currentUserData"
      :available-roles="availableRoles"
      @close="closeDetailPanel"
      @success="syncCurrentUserAfterRefresh"
      @change-password="openPasswordDialog"
      @toggle-status="toggleStatus"
    />

    <UserDialog
      v-model:visible="dialogVisible"
      :type="dialogType"
      :user-data="currentUserData"
      @submit="syncCurrentUserAfterRefresh"
    />

    <UserPasswordDialog
      v-model="passwordDialogVisible"
      :user-data="currentUserData"
      @success="syncCurrentUserAfterRefresh"
    />
  </div>
</template>
