<script setup lang="ts">
import { ElMessageBox } from 'element-plus';
import { useTable } from '@/common/composables/useTable';
import { fetchGetRoleList, fetchDeleteRole } from '@/api/auth';
import { useAuth } from '@/common/composables/useAuth';
import { Permissions } from '@/domain/constants/permissions.ts';
import { formatRoleLabel } from '../utils/role-label';
import RoleEditDialog from './modules/role-edit-dialog.vue';
import RolePermissionPanel from './modules/role-permission-panel.vue';

defineOptions({ name: 'Role' });

const { hasAuth } = useAuth();

const viewMode = ref<'list' | 'permission'>('list');
const dialogVisible = ref(false);
const dialogType = ref<'add' | 'edit'>('add');
const currentRoleData = ref<any>(undefined);

const filterRoleName = ref('');
const filterDescription = ref('');
const quickSearch = ref('');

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
    apiFn: fetchGetRoleList,
    paginationKey: {
      current: 'Page',
      size: 'PageSize',
    },
    apiParams: {
      Page: 1,
      PageSize: 20,
    },
    columnsFactory: () => [
      { prop: 'name', label: 'Tên vai trò' },
      { prop: 'description', label: 'Mô tả' },
    ],
  },
});

const filteredRows = computed(() => {
  const rows = data.value || [];
  const keyword = quickSearch.value.trim().toLowerCase();
  if (!keyword) return rows;
  return rows.filter(
    (row: any) =>
      String(row.name || '')
        .toLowerCase()
        .includes(keyword) ||
      String(row.description || '')
        .toLowerCase()
        .includes(keyword)
  );
});

const paginationSummary = computed(() => {
  const total = pagination.total || 0;
  if (total === 0) return 'Hiển thị 0 tới 0 của 0 dữ liệu';
  const start = (pagination.current - 1) * pagination.size + 1;
  const end = Math.min(pagination.current * pagination.size, total);
  return `Hiển thị ${start} tới ${end} của ${total} dữ liệu`;
});

const handleSearch = () => {
  const filters: string[] = [];
  if (filterRoleName.value.trim()) {
    filters.push(`Name@=${filterRoleName.value.trim()}`);
  }
  if (filterDescription.value.trim()) {
    filters.push(`Description@=${filterDescription.value.trim()}`);
  }
  replaceSearchParams({
    Filters: filters.join(',') || undefined,
  });
  getData();
};

const handleReset = () => {
  filterRoleName.value = '';
  filterDescription.value = '';
  quickSearch.value = '';
  replaceSearchParams({
    Filters: undefined,
  });
  getData();
};

const showDialog = (type: 'add' | 'edit', row?: any) => {
  dialogType.value = type;
  currentRoleData.value = row;
  dialogVisible.value = true;
};

const openPermissionPanel = (row: any) => {
  currentRoleData.value = row;
  viewMode.value = 'permission';
};

const closePermissionPanel = () => {
  viewMode.value = 'list';
};

const handleRowCommand = (command: string, row: any) => {
  switch (command) {
    case 'permission':
      openPermissionPanel(row);
      break;
    case 'edit':
      showDialog('edit', row);
      break;
    case 'delete':
      deleteRole(row);
      break;
  }
};

const handleDialogSuccess = async () => {
  await refreshData();
  if (viewMode.value === 'permission' && currentRoleData.value?.id) {
    const updated = (data.value || []).find((r: any) => r.id === currentRoleData.value.id);
    if (updated) {
      currentRoleData.value = updated;
    }
  }
};

const deleteRole = (row: any) => {
  ElMessageBox.confirm(
    `Bạn chắc chắn muốn xóa vai trò "${row.name}"? Hành động này không thể khôi phục!`,
    'Xác nhận xóa vai trò',
    {
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
      type: 'warning',
    }
  )
    .then(async () => {
      await fetchDeleteRole(row.id);
      ElMessage.success('Xóa vai trò thành công');
      refreshData();
    })
    .catch(() => {});
};
</script>

<template>
  <div :class="['resp-page animate__animated animate__fadeIn', { 'art-full-height': viewMode === 'list' }]">
    <!-- first_view: Bộ lọc + Danh sách vai trò -->
    <template v-if="viewMode === 'list'">
      <ElCard shadow="never" class="standard-list-card">
        <div class="filter-bar">
          <div class="filter-bar__left">
            <div class="filter-field">
              <span class="filter-field__label">Tên vai trò</span>
              <ElInput
                v-model="filterRoleName"
                placeholder="Nhập tên vai trò..."
                clearable
                class="filter-field__control"
                @keyup.enter="handleSearch"
              />
            </div>

            <div class="filter-field">
              <span class="filter-field__label">Mô tả</span>
              <ElInput
                v-model="filterDescription"
                placeholder="Nhập mô tả..."
                clearable
                class="filter-field__control"
                @keyup.enter="handleSearch"
              />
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
              v-auth="Permissions.Admin.RoleManagement.Create"
              type="primary"
              @click="showDialog('add')"
            >
              <ArtSvgIcon icon="ri:add-line" class="mr-1" />
              Thêm
            </ElButton>
          </div>
        </div>

        <div class="table-toolbar">
          <div class="table-toolbar__size whitespace-nowrap">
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
          </div>

          <div class="table-toolbar__search">
            <span>Tìm kiếm:</span>
            <ElInput
              v-model="quickSearch"
              placeholder="Lọc nhanh tên hoặc mô tả..."
              clearable
              class="table-toolbar__search-input"
            >
              <template #prefix>
                <ArtSvgIcon icon="ri:search-line" />
              </template>
            </ElInput>
          </div>
        </div>

        <ElTable v-loading="loading" :data="filteredRows" border stripe class="w-full">
          <ElTableColumn label="Hành động" width="130" align="center">
            <template #default="{ row }">
              <ElDropdown trigger="click" @command="(cmd: string) => handleRowCommand(cmd, row)">
                <ElButton size="small" plain>
                  Hành động
                  <ArtSvgIcon icon="ri:arrow-down-s-line" class="ml-1" />
                </ElButton>
                <template #dropdown>
                  <ElDropdownMenu>
                    <ElDropdownItem
                      v-if="hasAuth(Permissions.Admin.RoleManagement.Edit)"
                      command="permission"
                    >
                      <ArtSvgIcon icon="ri:shield-keyhole-line" class="mr-2" />
                      Phân quyền
                    </ElDropdownItem>
                    <ElDropdownItem
                      v-if="hasAuth(Permissions.Admin.RoleManagement.Edit)"
                      command="edit"
                    >
                      <ArtSvgIcon icon="ri:edit-2-line" class="mr-2" />
                      Sửa
                    </ElDropdownItem>
                    <ElDropdownItem
                      v-if="hasAuth(Permissions.Admin.RoleManagement.Delete)"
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

          <ElTableColumn prop="name" label="Tên" min-width="200">
            <template #default="{ row }">
              <button
                type="button"
                class="code-highlight bg-transparent border-0 p-0 cursor-pointer hover:underline text-left"
                @click="openPermissionPanel(row)"
              >
                {{ formatRoleLabel(row.name) }}
              </button>
            </template>
          </ElTableColumn>

          <ElTableColumn prop="description" label="Mô tả" min-width="320" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="cell-standard">{{ row.description || '—' }}</span>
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

    <!-- second_view: Chi tiết thông tin & phân quyền vai trò -->
    <RolePermissionPanel
      v-else
      :role-data="currentRoleData"
      @close="closePermissionPanel"
      @success="refreshData"
      @edit-role="(role) => showDialog('edit', role)"
    />

    <RoleEditDialog
      v-model="dialogVisible"
      :dialog-type="dialogType"
      :role-data="currentRoleData"
      @success="handleDialogSuccess"
    />
  </div>
</template>
