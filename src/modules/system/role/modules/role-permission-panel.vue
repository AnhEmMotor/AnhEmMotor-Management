<script setup lang="ts">
import { fetchGetPermissionStructure, fetchGetRolePermissions, fetchUpdateRole } from '@/api/auth';
import { Permissions } from '@/domain/constants/permissions.ts';
import { useAuth } from '@/common/composables/useAuth';

interface Props {
  roleData?: any;
}

interface Emits {
  (e: 'close'): void;
  (e: 'success'): void;
  (e: 'edit-role', role: any): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { hasAuth } = useAuth();

const treeRef = ref();
const isExpandAll = ref(true);
const isSelectAll = ref(false);
const loadingStructure = ref(false);
const loadingCurrent = ref(false);
const saving = ref(false);
const selectedCount = ref(0);

interface TreePermissionNode {
  id: string;
  label: string;
  description?: string;
  children?: TreePermissionNode[];
}

const treeData = ref<TreePermissionNode[]>([]);
const permissionDependencies = ref<Record<string, string[]>>({});
const permissionConflicts = ref<Record<string, string[]>>({});
const lastCheckedKeys = ref<string[]>([]);

const defaultProps = {
  children: 'children',
  label: 'label',
};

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

const updateSelectedSummary = () => {
  const allKeys = getAllNodeKeys(treeData.value);
  const currentChecked = (treeRef.value?.getCheckedKeys() || []) as string[];
  const leafIds = new Set<string>();
  treeData.value.forEach((mod) => {
    mod.children?.forEach((feat) => {
      feat.children?.forEach((act) => leafIds.add(act.id));
    });
  });
  selectedCount.value = currentChecked.filter((id) => leafIds.has(id)).length;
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

const loadRolePermissions = async () => {
  if (!props.roleData?.id) return;
  loadingCurrent.value = true;
  try {
    const permissions = await fetchGetRolePermissions(props.roleData.id);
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
      updateSelectedSummary();
    });
  } catch (error) {
    console.error('Failed to load role permissions:', error);
    ElMessage.error('Không thể lấy danh sách quyền của vai trò');
  } finally {
    loadingCurrent.value = false;
  }
};

watch(
  () => props.roleData?.id,
  async (newId) => {
    if (newId) {
      await loadPermissionStructure();
      await loadRolePermissions();
    } else {
      treeRef.value?.setCheckedKeys([]);
      lastCheckedKeys.value = [];
      selectedCount.value = 0;
    }
  },
  { immediate: true }
);

const savePermission = async () => {
  if (!props.roleData) return;
  saving.value = true;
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

    await fetchUpdateRole(props.roleData.id, {
      roleName: props.roleData.name,
      description: props.roleData.description || '',
      permissions: realPermissions,
    });

    ElMessage.success('Cập nhật quyền hạn vai trò thành công!');
    emit('success');
    emit('close');
  } catch (error) {
    console.error('Failed to save permissions:', error);
  } finally {
    saving.value = false;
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
  updateSelectedSummary();
};

const clearAllPermissions = () => {
  const tree = treeRef.value;
  if (!tree) return;
  tree.setCheckedKeys([]);
  lastCheckedKeys.value = [];
  updateSelectedSummary();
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
  updateSelectedSummary();
};
</script>

<template>
  <div class="vketi-second-view">
    <div class="vketi-second-view__topbar">
      <div class="vketi-second-view__title">
        <span>Phân quyền vai trò:</span>
        <strong class="text-[var(--el-color-primary)]">{{ roleData?.name }}</strong>
      </div>
      <ElButton circle plain @click="emit('close')" title="Đóng">
        <ArtSvgIcon icon="ri:close-line" />
      </ElButton>
    </div>

    <ElRow :gutter="16">
      <!-- Cột trái: Thông tin vai trò -->
      <ElCol :xs="24" :lg="10" class="mb-4 lg:mb-0">
        <ElCard shadow="never" class="vketi-panel-card">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="vketi-panel-card__header-title">Thông tin</span>
              <ElButton
                v-if="hasAuth(Permissions.Admin.RoleManagement.Edit)"
                size="small"
                type="primary"
                plain
                @click="emit('edit-role', roleData)"
              >
                <ArtSvgIcon icon="ri:edit-2-line" class="mr-1" />
                Sửa
              </ElButton>
            </div>
          </template>

          <table class="vketi-info-table">
            <tbody>
              <tr>
                <th>Tên vai trò</th>
                <td class="font-semibold text-[var(--el-text-color-primary)]">
                  {{ roleData?.name || '—' }}
                </td>
              </tr>
              <tr>
                <th>Mô tả</th>
                <td>{{ roleData?.description || 'Chưa có mô tả' }}</td>
              </tr>
              <tr>
                <th>Quyền đã gán</th>
                <td>
                  <ElTag type="primary" effect="light" size="small">
                    {{ selectedCount }} quyền
                  </ElTag>
                </td>
              </tr>
            </tbody>
          </table>
        </ElCard>
      </ElCol>

      <!-- Cột phải: Cây phân quyền -->
      <ElCol :xs="24" :lg="14">
        <ElCard shadow="never" class="vketi-panel-card">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="vketi-panel-card__header-title">Quyền</span>
              <ElButton size="small" plain @click="toggleExpandAll">
                {{ isExpandAll ? 'Thu gọn tất cả' : 'Mở rộng tất cả' }}
              </ElButton>
            </div>
          </template>

          <div v-loading="loadingStructure || loadingCurrent">
            <div class="flex justify-center mb-3">
              <ElButtonGroup>
                <ElButton type="primary" plain size="small" @click="selectAllPermissions">
                  <ArtSvgIcon icon="ri:checkbox-multiple-line" class="mr-1" />
                  Chọn tất cả
                </ElButton>
                <ElButton type="danger" plain size="small" @click="clearAllPermissions">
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

            <div class="vketi-permission-tree-box">
              <ElScrollbar max-height="52vh">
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
          </div>
        </ElCard>
      </ElCol>
    </ElRow>

    <div class="vketi-second-view__footer">
      <ElButton @click="emit('close')">Đóng</ElButton>
      <ElButton
        v-if="hasAuth(Permissions.Admin.RoleManagement.Edit)"
        type="primary"
        :loading="saving"
        @click="savePermission"
      >
        Lưu
      </ElButton>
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
    justify-content: space-between;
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

.vketi-info-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  tr {
    border-bottom: 1px solid var(--el-border-color-extra-light);

    &:nth-child(odd) {
      background-color: var(--el-fill-color-lighter);
    }

    &:last-child {
      border-bottom: none;
    }
  }

  th {
    width: 36%;
    padding: 10px 12px;
    text-align: left;
    font-weight: 600;
    color: var(--el-text-color-secondary);
    vertical-align: top;
  }

  td {
    padding: 10px 12px;
    color: var(--el-text-color-primary);
    overflow-wrap: break-word;
  }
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
  padding: 8px 10px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background-color: var(--el-bg-color);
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
