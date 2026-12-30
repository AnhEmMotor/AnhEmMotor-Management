<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import {
  fetchAssignUserRoles,
  fetchGetPermissionStructure,
  fetchGetRolePermissions,
  fetchUpdateRole,
  fetchUpdateUser,
} from '@/api/auth';
import { useAuth } from '@/common/composables/useAuth';
import { Permissions } from '@/domain/constants/permissions.ts';
import { normalizeBackendErrors } from '@/common/utils/form/error-helper';
import { formatRoleLabel } from '../../utils/role-label';

interface RoleOption {
  id: string;
  name: string;
  description?: string;
}

interface TreePermissionNode {
  id: string;
  label: string;
  description?: string;
  children?: TreePermissionNode[];
}

interface Props {
  userData?: any;
  availableRoles?: RoleOption[];
}

interface Emits {
  (e: 'close'): void;
  (e: 'success'): void;
  (e: 'change-password', user: any): void;
  (e: 'toggle-status', user: any): void;
}

const props = withDefaults(defineProps<Props>(), {
  userData: undefined,
  availableRoles: () => [],
});

const emit = defineEmits<Emits>();
const { hasAuth } = useAuth();

const isEditing = ref(false);
const savingProfile = ref(false);
const savingRoles = ref(false);
const formRef = ref<FormInstance>();
const formErrors = ref<Record<string, string>>({});

const editForm = reactive({
  fullName: '',
  phoneNumber: '',
  gender: '',
});

const selectedRoleIds = ref<string[]>([]);
const activePermissionRoleId = ref<string>('');

const treeRef = ref();
const isExpandAll = ref(true);
const isSelectAll = ref(false);
const loadingStructure = ref(false);
const loadingPermissions = ref(false);
const savingPermissions = ref(false);

const treeData = ref<TreePermissionNode[]>([]);
const permissionDependencies = ref<Record<string, string[]>>({});
const permissionConflicts = ref<Record<string, string[]>>({});
const lastCheckedKeys = ref<string[]>([]);

const defaultProps = {
  children: 'children',
  label: 'label',
};

const rules = reactive<FormRules>({
  fullName: [{ required: true, message: 'Vui lòng nhập họ và tên', trigger: 'blur' }],
  phoneNumber: [
    {
      pattern: /^0\d{9,10}$/,
      message: 'Số điện thoại không hợp lệ (10-11 số, bắt đầu bằng 0)',
      trigger: 'blur',
    },
  ],
});

const resolveRoleIds = (roles: string[] = []): string[] => {
  return roles
    .map((val) => {
      const target = String(val || '').toLowerCase();
      const matched = props.availableRoles.find(
        (r) =>
          String(r.id || '').toLowerCase() === target ||
          String(r.name || '').toLowerCase() === target
      );
      return matched ? matched.id : null;
    })
    .filter(Boolean) as string[];
};

const resolvedRoleNames = computed(() => {
  const roles = props.userData?.roles || [];
  return roles.map((val: string) => {
    const target = String(val || '').toLowerCase();
    const matched = props.availableRoles.find(
      (r) =>
        String(r.id || '').toLowerCase() === target ||
        String(r.name || '').toLowerCase() === target
    );
    return matched ? formatRoleLabel(matched.name) : formatRoleLabel(val);
  });
});

const assignedRoles = computed(() => {
  return props.availableRoles.filter((r) => selectedRoleIds.value.includes(r.id));
});

const activePermissionRole = computed(() => {
  return assignedRoles.value.find((r) => r.id === activePermissionRoleId.value) || null;
});

const userInitials = computed(() => {
  const name = String(props.userData?.fullName || props.userData?.userName || 'U').trim();
  const parts = name.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
});

const genderLabel = computed(() => {
  switch (props.userData?.gender) {
    case 'Male':
      return 'Nam';
    case 'Female':
      return 'Nữ';
    case 'Other':
      return 'Khác';
    default:
      return 'Chưa cập nhật';
  }
});

const getAllNodeKeys = (nodes: TreePermissionNode[]): string[] => {
  const keys: string[] = [];
  const traverse = (nodeList: TreePermissionNode[]): void => {
    nodeList.forEach((node) => {
      keys.push(node.id);
      if (node.children?.length) traverse(node.children);
    });
  };
  traverse(nodes);
  return keys;
};

const updateSelectAllState = () => {
  const allKeys = getAllNodeKeys(treeData.value);
  const currentChecked = (treeRef.value?.getCheckedKeys() || []) as string[];
  isSelectAll.value = currentChecked.length === allKeys.length && allKeys.length > 0;
};

const loadPermissionStructure = async () => {
  if (treeData.value.length > 0) return;
  loadingStructure.value = true;
  try {
    const res = await fetchGetPermissionStructure();
    permissionDependencies.value = res.dependencies || {};
    permissionConflicts.value = res.conflicts || {};

    const nodes: TreePermissionNode[] = ((res as any).modules || []).map((mod: any) => {
      const moduleChildren = (mod.features || []).map((feat: any) => {
        const featureChildren = (feat.permissions || []).map((perm: any) => ({
          id: perm.id,
          label: perm.name || perm.id,
          description: perm.description,
        }));
        return {
          id: feat.id,
          label: feat.name || feat.id,
          children: featureChildren,
        };
      });
      return {
        id: mod.id,
        label: mod.name || mod.id,
        children: moduleChildren,
      };
    });
    treeData.value = nodes;
  } catch (error) {
    console.error('Failed to load permission structure:', error);
    ElMessage.error('Không thể lấy cấu trúc quyền từ backend');
  } finally {
    loadingStructure.value = false;
  }
};

const loadRolePermissions = async (roleId: string) => {
  if (!roleId) {
    nextTick(() => {
      treeRef.value?.setCheckedKeys([]);
      lastCheckedKeys.value = [];
      isSelectAll.value = false;
    });
    return;
  }

  loadingPermissions.value = true;
  try {
    await loadPermissionStructure();
    const permissions = await fetchGetRolePermissions(roleId);
    nextTick(() => {
      const validActionIds = new Set<string>();
      treeData.value.forEach((mod) => {
        mod.children?.forEach((feat) => {
          feat.children?.forEach((act) => validActionIds.add(act.id));
        });
      });
      const leafPermissions = (permissions || []).filter((p) => validActionIds.has(p));

      treeRef.value?.setCheckedKeys(leafPermissions);
      lastCheckedKeys.value = treeRef.value?.getCheckedKeys() || [];
      updateSelectAllState();
    });
  } catch (error) {
    console.error('Failed to load role permissions:', error);
    ElMessage.error('Không thể lấy danh sách quyền của vai trò');
  } finally {
    loadingPermissions.value = false;
  }
};

const syncFromUserData = () => {
  if (!props.userData) return;
  editForm.fullName = props.userData.fullName || '';
  editForm.phoneNumber = props.userData.phoneNumber || '';
  editForm.gender = props.userData.gender || '';
  selectedRoleIds.value = resolveRoleIds(props.userData.roles || []);
  formErrors.value = {};

  if (
    !selectedRoleIds.value.includes(activePermissionRoleId.value) &&
    selectedRoleIds.value.length > 0
  ) {
    activePermissionRoleId.value = selectedRoleIds.value[0];
  } else if (selectedRoleIds.value.length === 0) {
    activePermissionRoleId.value = '';
  }
};

watch(
  () => props.userData,
  () => {
    isEditing.value = false;
    syncFromUserData();
    loadRolePermissions(activePermissionRoleId.value);
  },
  { immediate: true, deep: true }
);

watch(activePermissionRoleId, (newRoleId) => {
  loadRolePermissions(newRoleId);
});

const toggleEditMode = () => {
  if (isEditing.value) {
    isEditing.value = false;
    syncFromUserData();
  } else {
    syncFromUserData();
    isEditing.value = true;
  }
};

const handleSaveProfile = async () => {
  if (!formRef.value || !props.userData?.id) return;
  try {
    formErrors.value = {};
    await formRef.value.validate();
    savingProfile.value = true;

    await fetchUpdateUser(props.userData.id, {
      fullName: editForm.fullName,
      phoneNumber: editForm.phoneNumber,
      gender: editForm.gender,
    });

    ElMessage.success('Cập nhật thông tin tài khoản thành công!');
    isEditing.value = false;
    emit('success');
  } catch (error: any) {
    formErrors.value = normalizeBackendErrors(error, {
      fieldMappings: {
        phonenumber: 'phoneNumber',
        fullname: 'fullName',
        gender: 'gender',
      },
    });
  } finally {
    savingProfile.value = false;
  }
};

const handleSaveRoles = async () => {
  if (!props.userData?.id) return;
  savingRoles.value = true;
  try {
    await fetchAssignUserRoles(props.userData.id, selectedRoleIds.value);
    ElMessage.success('Cập nhật vai trò người dùng thành công!');
    if (
      !selectedRoleIds.value.includes(activePermissionRoleId.value) &&
      selectedRoleIds.value.length > 0
    ) {
      activePermissionRoleId.value = selectedRoleIds.value[0];
    } else if (selectedRoleIds.value.length === 0) {
      activePermissionRoleId.value = '';
    }
    emit('success');
  } catch (error) {
    console.error('Failed to assign roles:', error);
  } finally {
    savingRoles.value = false;
  }
};

const toggleExpandAll = () => {
  const tree = treeRef.value;
  if (!tree) return;
  const nodes = tree.store.nodesMap;
  Object.values(nodes).forEach((node: any) => {
    node.expanded = !isExpandAll.value;
  });
  isExpandAll.value = !isExpandAll.value;
};

const selectAllPermissions = () => {
  const tree = treeRef.value;
  if (!tree) return;
  const allKeys = getAllNodeKeys(treeData.value);
  tree.setCheckedKeys(allKeys);
  lastCheckedKeys.value = allKeys;
  updateSelectAllState();
};

const clearAllPermissions = () => {
  const tree = treeRef.value;
  if (!tree) return;
  tree.setCheckedKeys([]);
  lastCheckedKeys.value = [];
  updateSelectAllState();
};

const handleTreeCheck = (_data: any, state: any) => {
  let checkedKeys = (state.checkedKeys || []) as string[];
  const prevChecked = lastCheckedKeys.value;

  const newlyChecked = checkedKeys.filter((k) => !prevChecked.includes(k));
  const keysToRemove = new Set<string>();

  if (newlyChecked.length > 0) {
    const keysToAdd = new Set<string>();

    const addDependencies = (key: string) => {
      const deps = permissionDependencies.value[key] || [];
      deps.forEach((dep) => {
        if (!checkedKeys.includes(dep) && !keysToAdd.has(dep)) {
          keysToAdd.add(dep);
          addDependencies(dep);
        }
      });
    };
    newlyChecked.forEach(addDependencies);

    if (keysToAdd.size > 0) {
      checkedKeys = [...checkedKeys, ...Array.from(keysToAdd)];
    }

    const activeChecked = new Set(checkedKeys);
    const allToCheck = [...newlyChecked, ...Array.from(keysToAdd)];

    allToCheck.forEach((key) => {
      const conflicts = permissionConflicts.value[key] || [];
      conflicts.forEach((conflictKey) => {
        if (activeChecked.has(conflictKey) && !keysToRemove.has(conflictKey)) {
          keysToRemove.add(conflictKey);
        }
      });
    });
  }

  const newlyUnchecked = [
    ...prevChecked.filter((k) => !checkedKeys.includes(k)),
    ...Array.from(keysToRemove),
  ];

  if (newlyUnchecked.length > 0) {
    const removeDependents = (key: string) => {
      Object.entries(permissionDependencies.value).forEach(([dependentKey, deps]) => {
        if (
          deps.includes(key) &&
          (checkedKeys.includes(dependentKey) || newlyChecked.includes(dependentKey)) &&
          !keysToRemove.has(dependentKey)
        ) {
          keysToRemove.add(dependentKey);
          removeDependents(dependentKey);
        }
      });
    };
    newlyUnchecked.forEach(removeDependents);
  }

  if (keysToRemove.size > 0) {
    checkedKeys = checkedKeys.filter((k) => !keysToRemove.has(k));
  }

  treeRef.value?.setCheckedKeys(checkedKeys);
  lastCheckedKeys.value = treeRef.value?.getCheckedKeys() || [];
  updateSelectAllState();
};

const savePermissions = async () => {
  const targetRole = activePermissionRole.value;
  if (!targetRole) {
    ElMessage.warning('Tài khoản chưa có vai trò nào để lưu phân quyền');
    return;
  }

  savingPermissions.value = true;
  try {
    const checkedKeys = (treeRef.value?.getCheckedKeys(false) || []) as string[];
    const halfCheckedKeys = (treeRef.value?.getHalfCheckedKeys() || []) as string[];
    const allSelectedKeys = [...checkedKeys, ...halfCheckedKeys];

    const validPermissionIds = new Set<string>();
    treeData.value.forEach((mod) => {
      validPermissionIds.add(mod.id);
      mod.children?.forEach((feat) => {
        feat.children?.forEach((act) => validPermissionIds.add(act.id));
      });
    });

    const realPermissions = allSelectedKeys.filter((id) => validPermissionIds.has(id));

    await fetchUpdateRole(targetRole.id, {
      roleName: targetRole.name,
      description: targetRole.description || '',
      permissions: realPermissions,
    });

    ElMessage.success(`Cập nhật quyền hạn cho vai trò "${targetRole.name}" thành công!`);
    emit('success');
  } catch (error) {
    console.error('Failed to save permissions:', error);
  } finally {
    savingPermissions.value = false;
  }
};
</script>

<template>
  <div class="vketi-second-view">
    <div class="flex justify-end">
      <ElButton circle plain size="small" @click="emit('close')" title="Đóng">
        <ArtSvgIcon icon="ri:close-line" />
      </ElButton>
    </div>

    <ElRow :gutter="16" class="vketi-equal-row">
      <!-- Cột trái: Tài khoản, Vai trò & Bảo mật -->
      <ElCol :xs="24" :lg="10" class="mb-4 lg:mb-0">
        <ElCard shadow="never" class="vketi-panel-card mb-4">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="vketi-panel-card__header-title">Tài khoản</span>
              <ElButton
                v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
                size="small"
                :type="isEditing ? 'default' : 'primary'"
                plain
                @click="toggleEditMode"
              >
                <ArtSvgIcon :icon="isEditing ? 'ri:close-line' : 'ri:edit-2-line'" class="mr-1" />
                {{ isEditing ? 'Đóng' : 'Sửa' }}
              </ElButton>
            </div>
          </template>

          <div v-if="!isEditing">
            <div class="vketi-profile-header">
              <div class="vketi-profile-avatar">
                <img v-if="userData?.avatar" :src="userData.avatar" alt="Avatar" />
                <span v-else>{{ userInitials }}</span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-lg font-semibold text-[var(--el-text-color-primary)] truncate">
                  {{ userData?.fullName || 'Chưa cập nhật tên' }}
                </div>
                <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <ElTag size="small" type="primary" effect="plain">
                    @{{ userData?.userName }}
                  </ElTag>
                  <ElTag
                    size="small"
                    :class="
                      userData?.status === 'Active'
                        ? '!bg-emerald-50 !text-emerald-700 !border-emerald-300 font-semibold'
                        : '!bg-red-50 !text-red-700 !border-red-300 font-semibold'
                    "
                  >
                    {{ userData?.status === 'Active' ? 'Hoạt động' : 'Bị khóa' }}
                  </ElTag>
                  <ElTag
                    v-for="roleName in resolvedRoleNames"
                    :key="roleName"
                    size="small"
                    type="info"
                    effect="plain"
                  >
                    {{ roleName }}
                  </ElTag>
                </div>
              </div>
            </div>

            <div class="vketi-profile-meta">
              <div class="vketi-profile-meta__item">
                <ArtSvgIcon icon="ri:user-line" class="vketi-profile-meta__icon" />
                <span class="vketi-profile-meta__label">Giới tính:</span>
                <span class="vketi-profile-meta__value">{{ genderLabel }}</span>
              </div>
              <div class="vketi-profile-meta__item">
                <ArtSvgIcon icon="ri:phone-line" class="vketi-profile-meta__icon" />
                <span class="vketi-profile-meta__label">Số điện thoại:</span>
                <span class="vketi-profile-meta__value">
                  {{ userData?.phoneNumber || 'Chưa cập nhật' }}
                </span>
              </div>
              <div class="vketi-profile-meta__item">
                <ArtSvgIcon icon="ri:mail-line" class="vketi-profile-meta__icon" />
                <span class="vketi-profile-meta__label">Email:</span>
                <span class="vketi-profile-meta__value">
                  {{ userData?.email || 'Chưa cập nhật' }}
                </span>
              </div>
            </div>
          </div>

          <div v-else>
            <ElForm ref="formRef" :model="editForm" :rules="rules" label-position="top">
              <ElFormItem label="Họ và tên" prop="fullName" :error="formErrors.fullName">
                <ElInput v-model="editForm.fullName" placeholder="Nhập họ và tên..." />
              </ElFormItem>
              <ElFormItem label="Số điện thoại" prop="phoneNumber" :error="formErrors.phoneNumber">
                <ElInput
                  v-model="editForm.phoneNumber"
                  placeholder="Nhập số điện thoại..."
                  maxlength="11"
                />
              </ElFormItem>
              <ElFormItem label="Giới tính" prop="gender" :error="formErrors.gender">
                <ElSelect
                  v-model="editForm.gender"
                  clearable
                  placeholder="Chọn giới tính..."
                  class="w-full"
                >
                  <ElOption label="Nam" value="Male" />
                  <ElOption label="Nữ" value="Female" />
                  <ElOption label="Khác" value="Other" />
                </ElSelect>
              </ElFormItem>
              <div class="flex justify-end gap-2 mt-4">
                <ElButton @click="toggleEditMode">Hủy</ElButton>
                <ElButton type="primary" :loading="savingProfile" @click="handleSaveProfile">
                  Lưu
                </ElButton>
              </div>
            </ElForm>
          </div>
        </ElCard>

        <ElCard shadow="never" class="vketi-panel-card mb-4">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="vketi-panel-card__header-title">Phân quyền vai trò</span>
              <ElButton
                v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
                size="small"
                type="primary"
                :loading="savingRoles"
                @click="handleSaveRoles"
              >
                <ArtSvgIcon icon="ri:save-line" class="mr-1" />
                Lưu vai trò
              </ElButton>
            </div>
          </template>

          <div v-if="availableRoles.length > 0" class="vketi-role-checklist">
            <ElCheckboxGroup
              v-model="selectedRoleIds"
              :disabled="!hasAuth(Permissions.Admin.UserManagement.Edit)"
              class="flex flex-col gap-2 w-full"
            >
              <div v-for="role in availableRoles" :key="role.id" class="vketi-role-checklist__item">
                <ElCheckbox :value="role.id">
                  <span class="font-medium text-[var(--el-text-color-primary)]">
                    {{ formatRoleLabel(role.name) }}
                  </span>
                </ElCheckbox>
                <span v-if="role.description" class="text-xs text-[var(--el-text-color-secondary)]">
                  {{ role.description }}
                </span>
              </div>
            </ElCheckboxGroup>
          </div>
          <ElEmpty v-else description="Chưa có dữ liệu vai trò" :image-size="60" />
        </ElCard>

        <ElCard shadow="never" class="vketi-panel-card">
          <template #header>
            <span class="vketi-panel-card__header-title">Thao tác bảo mật</span>
          </template>

          <div class="flex flex-wrap gap-2">
            <ElButton
              v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
              type="primary"
              plain
              @click="emit('change-password', userData)"
            >
              <ArtSvgIcon icon="ri:lock-password-line" class="mr-1" />
              Đổi mật khẩu
            </ElButton>

            <ElButton
              v-if="hasAuth(Permissions.Admin.UserManagement.Edit)"
              :type="userData?.status === 'Active' ? 'danger' : 'success'"
              plain
              @click="emit('toggle-status', userData)"
            >
              <ArtSvgIcon
                :icon="userData?.status === 'Active' ? 'ri:lock-2-line' : 'ri:lock-unlock-line'"
                class="mr-1"
              />
              {{ userData?.status === 'Active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản' }}
            </ElButton>
          </div>
        </ElCard>
      </ElCol>

      <!-- Cột phải: Bảng cây Quyền (đồng bộ từ auth-manage/role) -->
      <ElCol :xs="24" :lg="14" class="vketi-right-col">
        <ElCard shadow="never" class="vketi-panel-card vketi-permission-card">
          <template #header>
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-3">
                <span class="vketi-panel-card__header-title">Quyền</span>
                <ElSelect
                  v-if="assignedRoles.length > 0"
                  v-model="activePermissionRoleId"
                  size="small"
                  style="width: 210px"
                  placeholder="Chọn vai trò để xem/sửa quyền"
                >
                  <ElOption
                    v-for="role in assignedRoles"
                    :key="role.id"
                    :label="formatRoleLabel(role.name)"
                    :value="role.id"
                  />
                </ElSelect>
              </div>
              <ElButton size="small" plain @click="toggleExpandAll">
                {{ isExpandAll ? 'Thu gọn tất cả' : 'Mở rộng tất cả' }}
              </ElButton>
            </div>
          </template>

          <div v-loading="loadingStructure || loadingPermissions" class="vketi-permission-body">
            <template v-if="assignedRoles.length > 0">
              <div class="mb-3">
                <ElButtonGroup class="vketi-btn-group-full">
                  <ElButton type="primary" plain class="flex-1" @click="selectAllPermissions">
                    <ArtSvgIcon icon="ri:checkbox-multiple-line" class="mr-1" />
                    Chọn tất cả
                  </ElButton>
                  <ElButton type="danger" plain class="flex-1" @click="clearAllPermissions">
                    <ArtSvgIcon icon="ri:checkbox-multiple-blank-line" class="mr-1" />
                    Bỏ tất cả
                  </ElButton>
                </ElButtonGroup>
              </div>

              <div class="vketi-permission-note mb-3">
                <ArtSvgIcon icon="ri:alert-line" class="mr-1.5 shrink-0" />
                <span>
                  Lưu ý: Khi thêm quyền, hệ thống sẽ tự động chọn các quyền XEM phụ thuộc và loại bỏ
                  quyền xung đột nếu có.
                </span>
              </div>

              <div class="vketi-permission-tree-box flex-1">
                <ElScrollbar height="100%">
                  <ElTree
                    ref="treeRef"
                    :data="treeData"
                    show-checkbox
                    node-key="id"
                    :default-expand-all="isExpandAll"
                    :props="defaultProps"
                    @check="handleTreeCheck"
                  >
                    <template #default="{ data }">
                      <div class="custom-tree-node">
                        <span class="node-label">{{ data.label }}</span>
                        <span v-if="data.description" class="node-description">
                          — {{ data.description }}
                        </span>
                      </div>
                    </template>
                  </ElTree>
                </ElScrollbar>
              </div>
            </template>

            <ElEmpty
              v-else
              description="Tài khoản chưa được gán vai trò nào. Hãy chọn vai trò ở cột bên trái và bấm Lưu vai trò để xem/cấu hình quyền."
              :image-size="72"
            />
          </div>

          <template #footer>
            <div class="flex items-center justify-end gap-2">
              <ElButton @click="emit('close')">Đóng</ElButton>
              <ElButton
                v-if="hasAuth(Permissions.Admin.RoleManagement.Edit) && activePermissionRole"
                type="primary"
                :loading="savingPermissions"
                @click="savePermissions"
              >
                Lưu
              </ElButton>
            </div>
          </template>
        </ElCard>
      </ElCol>
    </ElRow>
  </div>
</template>

<style scoped lang="scss">
.vketi-second-view {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-bottom: 16px;

  &__footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 4px 0;
  }
}

.vketi-panel-card {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: var(--custom-radius, 8px);

  &__header-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }
}

.vketi-profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.vketi-profile-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
  border: 2px solid var(--el-color-primary-light-7);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.vketi-profile-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 14px;

  &__item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
  }

  &__icon {
    font-size: 16px;
    color: var(--el-text-color-secondary);
    flex-shrink: 0;
  }

  &__label {
    color: var(--el-text-color-secondary);
    min-width: 106px;
  }

  &__value {
    font-weight: 500;
    color: var(--el-text-color-primary);
  }
}

.vketi-role-checklist {
  max-height: 190px;
  overflow-y: auto;

  &__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 10px;
    border: 1px solid var(--el-border-color-extra-light);
    border-radius: 6px;
    background-color: var(--el-fill-color-blank);

    &:hover {
      background-color: var(--el-fill-color-lighter);
    }
  }
}

.vketi-btn-group-full {
  display: flex !important;
  width: 100%;

  :deep(> .el-button) {
    flex: 1;
  }
}

.vketi-equal-row {
  align-items: stretch;
}

.vketi-right-col {
  display: flex;
  flex-direction: column;
}

.vketi-permission-card {
  flex: 1;
  display: flex;
  flex-direction: column;

  :deep(.el-card__body) {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
}

.vketi-permission-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.vketi-permission-note {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--el-color-warning-dark-2, #b88230);
  background-color: var(--el-color-warning-light-9);
  border: 1px solid var(--el-color-warning-light-7);
  border-radius: 6px;
}

.vketi-permission-tree-box {
  position: relative;
  min-height: 420px;
  padding: 8px 10px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background-color: var(--el-bg-color);

  :deep(.el-scrollbar) {
    position: absolute;
    inset: 8px 10px;
    height: auto;
  }
}

.custom-tree-node {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  font-size: 14px;

  .node-label {
    font-weight: 500;
    color: var(--el-text-color-primary);
  }

  .node-description {
    margin-left: 6px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}
</style>
