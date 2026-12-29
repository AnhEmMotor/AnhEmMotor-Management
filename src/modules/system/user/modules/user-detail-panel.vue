<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import { fetchAssignUserRoles, fetchUpdateUser } from '@/api/auth';
import { useAuth } from '@/common/composables/useAuth';
import { Permissions } from '@/domain/constants/permissions.ts';
import { normalizeBackendErrors } from '@/common/utils/form/error-helper';

interface RoleOption {
  id: string;
  name: string;
  description?: string;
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
    return matched ? matched.name : val;
  });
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

const syncFromUserData = () => {
  if (!props.userData) return;
  editForm.fullName = props.userData.fullName || '';
  editForm.phoneNumber = props.userData.phoneNumber || '';
  editForm.gender = props.userData.gender || '';
  selectedRoleIds.value = resolveRoleIds(props.userData.roles || []);
  formErrors.value = {};
};

watch(
  () => props.userData,
  () => {
    isEditing.value = false;
    syncFromUserData();
  },
  { immediate: true, deep: true }
);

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
    emit('success');
  } catch (error) {
    console.error('Failed to assign roles:', error);
  } finally {
    savingRoles.value = false;
  }
};
</script>

<template>
  <div class="vketi-second-view">
    <div class="vketi-second-view__topbar">
      <div class="vketi-second-view__title">
        <span>Thông tin tài khoản:</span>
        <strong class="text-[var(--el-color-primary)]">
          {{ userData?.fullName || userData?.userName }}
        </strong>
      </div>
      <ElButton circle plain @click="emit('close')" title="Đóng">
        <ArtSvgIcon icon="ri:close-line" />
      </ElButton>
    </div>

    <ElRow :gutter="16">
      <!-- Cột trái: Card Tài khoản (giống AccountManage/P_View.cshtml) -->
      <ElCol :xs="24" :lg="12" class="mb-4 lg:mb-0">
        <ElCard shadow="never" class="vketi-panel-card">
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

          <!-- Chế độ xem -->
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
                    :type="userData?.status === 'Active' ? 'success' : 'danger'"
                    effect="light"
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

          <!-- Chế độ sửa inline -->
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
      </ElCol>

      <!-- Cột phải: Vai trò & Thao tác bảo mật -->
      <ElCol :xs="24" :lg="12">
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
                    {{ role.name }}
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
                :icon="
                  userData?.status === 'Active' ? 'ri:lock-2-line' : 'ri:lock-unlock-line'
                "
                class="mr-1"
              />
              {{ userData?.status === 'Active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản' }}
            </ElButton>
          </div>
        </ElCard>
      </ElCol>
    </ElRow>

    <div class="vketi-second-view__footer">
      <ElButton @click="emit('close')">Đóng</ElButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.vketi-second-view {
  display: flex;
  flex-direction: column;
  gap: 14px;

  &__topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: var(--custom-radius, 8px);
  }

  &__title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    color: var(--el-text-color-primary);
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding: 12px 16px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: var(--custom-radius, 8px);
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
  max-height: 280px;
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
</style>
