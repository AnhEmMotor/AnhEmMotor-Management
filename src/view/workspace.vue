<script setup lang="ts">
import { ref, markRaw } from 'vue';
import {
  DataAnalysis,
  Service,
  Box,
  UserFilled,
  Wallet,
  Tickets,
  ArrowRight,
} from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { useCommon } from '@/common/composables/useCommon';
import ArtHeaderBar from '@/components/core/layouts/art-header-bar/index.vue';
import ArtFooter from '@/components/core/layouts/art-footer/index.vue';
import ArtGlobalComponent from '@/components/core/layouts/art-global-component/index.vue';
import { useWorktabStore } from '@/application/store/worktab';
import { useMenuStore } from '@/application/store/menu';
import { onMounted, computed } from 'vue';
import { moduleHasAccess } from '@/router/core/ModuleMenu';
import { adminMenu } from '@/modules/Admin/Menu';
import { marketingMenu } from '@/modules/Marketing/Menu';
import { warehouseMenu } from '@/modules/Warehouse/Menu';
import { factoryMenu } from '@/modules/Factory/Menu';
import { accountancyMenu } from '@/modules/Accountant/Menu';
import { orderMenu } from '@/modules/Order/Menu';

const router = useRouter();
const { homePath } = useCommon();
const worktabStore = useWorktabStore();
const menuStore = useMenuStore();

onMounted(() => {
  worktabStore.clearAll();
});

const handleWorkspaceClick = (workspace: any) => {
  if (workspace.hasAccess) {
    if (workspace.path) {
      router.push(workspace.path);
    } else {
      router.push(homePath.value || '/dashboard');
    }
  }
};

const workspaces = computed(() => {
  const menuList = menuStore.menuList;

  return [
    {
      title: 'Ban Điều Hành & Chủ Showroom',
      subtitle: 'Executive Overview',
      icon: markRaw(DataAnalysis),
      color: '#e11d48',
      shadowColor: 'rgba(225, 29, 72, 0.22)',
      hasAccess: moduleHasAccess(adminMenu, menuList),
      badge: { isDot: true, type: 'danger' },
      path: '/admin/dashboard/intro',
    },
    {
      title: 'Marketing & SEO',
      subtitle: 'MARKETING & SEO WORKSPACE',
      icon: markRaw(UserFilled),
      color: '#059669',
      shadowColor: 'rgba(5, 150, 105, 0.22)',
      hasAccess: moduleHasAccess(marketingMenu, menuList),
      badge: { isDot: false, value: 5, label: 'đơn mới', type: 'warning' },
      path: '/Marketing/intro',
    },
    {
      title: 'Quản Lý Kho & Hậu Cần',
      subtitle: 'Inventory & Asset Logistics',
      icon: markRaw(Box),
      color: '#d97706',
      shadowColor: 'rgba(217, 119, 6, 0.22)',
      hasAccess: moduleHasAccess(warehouseMenu, menuList),
      path: '/Warehouse/intro',
    },
    {
      title: 'Dịch Vụ & Xưởng Sửa Chữa',
      subtitle: 'Workshop Operations',
      icon: markRaw(Service),
      color: '#2563eb',
      shadowColor: 'rgba(37, 99, 235, 0.22)',
      hasAccess: moduleHasAccess(factoryMenu, menuList),
      path: '/factory/workshop/banner',
    },
    {
      title: 'Kế Toán, Lương & Thuế',
      subtitle: 'Financial & Compliance',
      icon: markRaw(Wallet),
      color: '#7c3aed',
      shadowColor: 'rgba(124, 58, 237, 0.22)',
      hasAccess: moduleHasAccess(accountancyMenu, menuList),
      path: '/Accountant/intro',
    },
    {
      title: 'Đơn hàng & Vận chuyển',
      subtitle: 'ORDER & TRANSFER WORKSPACE',
      icon: markRaw(Tickets),
      color: '#0284c7',
      shadowColor: 'rgba(2, 132, 199, 0.22)',
      hasAccess: moduleHasAccess(orderMenu, menuList),
      path: '/Order/management/draft',
    },
  ].filter((workspace) => workspace.hasAccess);
});
</script>

<template>
  <div class="portal-layout relative overflow-y-auto overflow-x-hidden">
    <div
      id="app-header"
      class="w-full sticky top-0 z-50 shadow-sm"
      style="background-color: var(--default-bg-color)"
    >
      <ArtHeaderBar :isPortal="true" />
    </div>

    <video autoplay loop muted playsinline class="portal-video-bg">
      <source src="@/assets/images/background_1.mp4" type="video/mp4" />
    </video>

    <div class="portal-bg-overlay"></div>
    <div class="portal-header relative z-10"></div>

    <div class="portal-container relative z-10">
      <div class="workspace-grid max-w-[1300px] mx-auto">
        <el-card
          v-for="(workspace, index) in workspaces"
          :key="index"
          class="workspace-card relative animate-fade-in-up"
          :class="{ 'is-disabled': !workspace.hasAccess }"
          :style="{
            '--theme-color': workspace.color,
            '--hover-shadow-color': workspace.shadowColor,
            'animation-delay': `${index * 0.1}s`,
          }"
          shadow="never"
          @click="handleWorkspaceClick(workspace)"
        >
          <div
            v-if="workspace.hasAccess && workspace.badge && workspace.badge.isDot"
            class="absolute top-0 right-0 -mt-2 -mr-2 flex h-4 w-4 z-20"
          >
            <span
              class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              :style="{ backgroundColor: workspace.color }"
            ></span>
            <span
              class="relative inline-flex rounded-full h-4 w-4 border-2 border-[var(--el-bg-color-overlay)] shadow-sm"
              :style="{ backgroundColor: workspace.color }"
            ></span>
          </div>

          <div class="card-accent-bar" :style="{ background: workspace.color }"></div>

          <div class="card-header">
            <div class="flex items-center gap-3">
              <div
                class="icon-wrapper"
                :style="{
                  backgroundColor: workspace.color + '18',
                  color: workspace.color,
                  borderColor: workspace.color + '30',
                }"
              >
                <el-icon><component :is="workspace.icon" /></el-icon>
              </div>
              <span
                class="status-pill"
                :class="workspace.hasAccess ? 'is-granted' : 'is-locked'"
              >
                <span class="status-dot"></span>
                {{ workspace.hasAccess ? 'Đã cấp quyền' : 'Khóa truy cập' }}
              </span>
            </div>

            <div
              v-if="workspace.hasAccess && workspace.badge && !workspace.badge.isDot"
              class="realtime-badge"
              :class="workspace.badge.type"
            >
              <span
                class="badge-text"
                :style="{
                  color: workspace.color,
                  backgroundColor: workspace.color + '15',
                  border: `1px solid ${workspace.color}35`,
                }"
              >
                {{ workspace.badge.value }} {{ workspace.badge.label }}
              </span>
            </div>
          </div>

          <div class="card-content">
            <h3 class="workspace-title">{{ workspace.title }}</h3>
            <span class="workspace-subtitle" :style="{ color: workspace.color }">{{
              workspace.subtitle
            }}</span>
          </div>

          <div class="card-footer">
            <span class="enter-text">Truy cập phân hệ</span>
            <span class="enter-arrow" :style="{ color: workspace.color }">
              <el-icon><ArrowRight /></el-icon>
            </span>
          </div>
        </el-card>
      </div>
    </div>

    <div class="relative z-10 mt-auto">
      <ArtFooter :isPortal="true" />
    </div>

    <div id="app-global">
      <ArtGlobalComponent />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  opacity: 0;
  animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.animate-fade-in-down {
  animation: fadeInDown 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.portal-layout {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;

  .portal-video-bg {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    object-fit: cover;
    z-index: 0;
    pointer-events: none;
  }

  .portal-bg-overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    background-color: var(--el-bg-color-page);
    opacity: 0.45;
    -webkit-backdrop-filter: blur(3px);
    backdrop-filter: blur(3px);
  }

  .portal-header {
    padding: 60px 20px 40px;
    margin-bottom: 20px;

    .header-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 1000px;
      margin: 0 auto;
      text-align: center;

      .welcome-badge {
        display: inline-flex;
        align-items: center;
        padding: 6px 16px;
        margin-bottom: 20px;
        font-size: 12px;
        font-weight: 700;
        color: var(--el-color-primary);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        background: var(--el-color-primary-light-9);
        border: 1px solid var(--el-color-primary-light-5);
        border-radius: 30px;
        box-shadow: 0 4px 15px rgb(0 0 0 / 10%);
        -webkit-backdrop-filter: blur(10px);
        backdrop-filter: blur(10px);

        .el-icon {
          font-size: 14px;
          color: var(--el-color-warning);
        }
      }

      .title {
        margin-bottom: 16px;
        font-size: 42px;
        font-weight: 900;
        line-height: 1.2;
        color: var(--el-text-color-primary);
        letter-spacing: -1px;
        text-shadow:
          0 2px 15px var(--el-bg-color),
          0 0 30px var(--el-bg-color);
      }

      .subtitle {
        max-width: 650px;
        margin: 0 auto;
        font-size: 16px;
        font-weight: 500;
        line-height: 1.7;
        color: var(--el-text-color-primary);
        text-shadow:
          0 2px 10px var(--el-bg-color),
          0 0 20px var(--el-bg-color);
        opacity: 0.9;
      }
    }
  }

  .portal-container {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 0 20px 60px;

    .workspace-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 18px;
      margin: auto;
      width: 100%;

      @media (width >= 768px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (width >= 1024px) {
        grid-template-columns: repeat(3, 1fr);

        .workspace-card:last-child:nth-child(3n + 1) {
          grid-column: 2;
        }
      }

      .workspace-card {
        position: relative;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        cursor: pointer;
        background: color-mix(in srgb, var(--el-bg-color-overlay) 90%, transparent);
        border: 1px solid color-mix(in srgb, var(--el-border-color-light) 80%, transparent);
        border-radius: 18px;
        box-shadow:
          0 6px 20px rgb(15 23 42 / 6%),
          0 1px 3px rgb(15 23 42 / 4%) !important;
        -webkit-backdrop-filter: blur(18px);
        backdrop-filter: blur(18px);
        transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);

        .card-accent-bar {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3.5px;
          opacity: 0.85;
          transition: opacity 0.3s, height 0.3s;
        }

        &:hover:not(.is-disabled) {
          border-color: color-mix(in srgb, var(--theme-color) 55%, transparent);
          box-shadow:
            0 18px 36px var(--hover-shadow-color),
            0 4px 12px rgb(15 23 42 / 6%) !important;
          transform: translateY(-5px);

          .card-accent-bar {
            opacity: 1;
            height: 4.5px;
          }

          .icon-wrapper {
            transform: scale(1.06);
          }

          .card-footer .enter-arrow {
            transform: translateX(4px);
            opacity: 1;
          }

          .card-footer .enter-text {
            color: var(--el-text-color-primary);
          }
        }

        &.is-disabled {
          cursor: not-allowed;
          background: var(--el-fill-color-lighter);
          opacity: 0.75;
          filter: grayscale(65%);
        }

        :deep(.el-card__body) {
          display: flex;
          flex-direction: column;
          flex: 1;
          padding: 22px 22px 18px;
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 44px;
          margin-bottom: 14px;

          .icon-wrapper {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 48px;
            height: 48px;
            font-size: 22px;
            border-radius: 13px;
            border: 1px solid transparent;
            transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          }

          .status-pill {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 4px 10px;
            border-radius: 999px;
            font-size: 11.5px;
            font-weight: 600;
            line-height: 1;

            .status-dot {
              width: 6px;
              height: 6px;
              border-radius: 50%;
            }

            &.is-granted {
              color: #047857;
              background: rgb(16 185 129 / 12%);
              border: 1px solid rgb(16 185 129 / 25%);

              .status-dot {
                background: #10b981;
              }
            }

            &.is-locked {
              color: var(--el-text-color-secondary);
              background: var(--el-fill-color);
              border: 1px solid var(--el-border-color);

              .status-dot {
                background: var(--el-text-color-placeholder);
              }
            }
          }

          .realtime-badge {
            display: flex;
            align-items: center;
            animation: pulse-badge 2s infinite;

            .badge-text {
              padding: 4px 10px;
              font-size: 11.5px;
              font-weight: 700;
              letter-spacing: 0.2px;
              border-radius: 999px;
            }
          }
        }

        .card-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          margin-bottom: 14px;

          .workspace-title {
            margin-bottom: 4px;
            font-size: 17.5px;
            font-weight: 800;
            line-height: 1.35;
            color: var(--el-text-color-primary);
            letter-spacing: -0.2px;
          }

          .workspace-subtitle {
            display: inline-block;
            margin-bottom: 0;
            font-size: 11.5px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.7px;
            opacity: 0.9;
          }
        }

        .card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 12px;
          border-top: 1px dashed var(--el-border-color-lighter);

          .enter-text {
            font-size: 12px;
            font-weight: 600;
            color: var(--el-text-color-secondary);
            transition: color 0.25s;
          }

          .enter-arrow {
            display: inline-flex;
            align-items: center;
            font-size: 15px;
            opacity: 0.7;
            transition:
              transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              opacity 0.25s;
          }
        }
      }
    }
  }

  @keyframes pulse-badge {
    0% {
      transform: scale(1);
    }

    50% {
      transform: scale(1.08);
    }

    100% {
      transform: scale(1);
    }
  }
}
</style>
