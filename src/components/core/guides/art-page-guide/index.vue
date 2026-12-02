<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElCollapseTransition } from 'element-plus';
import ArtSvgIcon from '@/components/core/base/art-svg-icon/index.vue';
import type { PageGuideConfig } from '@/config/pageGuides/types';

defineOptions({ name: 'ArtPageGuide' });

const props = defineProps<{
  guide: PageGuideConfig;
}>();

const route = useRoute();
const isOpen = ref(false);

watch(
  () => route.path,
  () => {
    isOpen.value = false;
  }
);

const toggleGuide = () => {
  isOpen.value = !isOpen.value;
};
</script>

<template>
  <div class="art-page-guide mb-3">
    <div class="flex items-center justify-end">
      <ElButton
        type="primary"
        plain
        size="small"
        class="art-page-guide__btn"
        :aria-expanded="isOpen"
        @click="toggleGuide"
      >
        <ArtSvgIcon icon="ri:book-open-line" class="mr-1.5 text-sm" />
        <span>HDSD</span>
        <ArtSvgIcon
          :icon="isOpen ? 'ri:arrow-up-s-line' : 'ri:arrow-down-s-line'"
          class="ml-1 text-sm"
        />
      </ElButton>
    </div>

    <ElCollapseTransition>
      <div v-show="isOpen" class="mt-2">
        <div
          class="art-page-guide__card rounded-lg border border-primary/40 bg-[var(--el-bg-color-overlay)] shadow-sm overflow-hidden"
          role="region"
          :aria-label="`Hướng dẫn sử dụng ${props.guide.title}`"
        >
          <div
            class="flex items-start gap-3 px-4 py-3 border-b border-[var(--el-border-color-lighter)] bg-primary/5"
          >
            <div
              class="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mt-0.5"
            >
              <ArtSvgIcon icon="ri:information-line" class="text-lg" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-sm text-[var(--el-text-color-primary)]">
                Hướng dẫn sử dụng chức năng:
                <span class="text-primary">{{ props.guide.title }}</span>
              </div>
              <p class="text-xs text-[var(--el-text-color-secondary)] mt-0.5 mb-0 leading-relaxed">
                {{ props.guide.description }}
              </p>
            </div>
            <button
              type="button"
              class="flex-shrink-0 p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--el-text-color-secondary)] cursor-pointer transition-colors"
              title="Đóng hướng dẫn"
              aria-label="Đóng hướng dẫn"
              @click="isOpen = false"
            >
              <ArtSvgIcon icon="ri:close-line" class="text-base" />
            </button>
          </div>

          <div class="p-4">
            <div
              class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3"
              v-if="props.guide.steps.length > 0"
            >
              <div
                v-for="(step, idx) in props.guide.steps"
                :key="idx"
                class="rounded-lg border border-[var(--el-border-color-lighter)] bg-[var(--el-fill-color-blank)] p-3 h-full"
              >
                <div class="flex items-center gap-2 mb-2">
                  <span
                    class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold flex-shrink-0"
                  >
                    {{ idx + 1 }}
                  </span>
                  <span class="font-semibold text-xs text-[var(--el-text-color-primary)]">
                    {{ step.title }}
                  </span>
                </div>
                <ul class="m-0 pl-4 space-y-1 text-xs text-[var(--el-text-color-regular)] list-disc">
                  <li v-for="(item, itemIdx) in step.items" :key="itemIdx" class="leading-relaxed">
                    {{ item }}
                  </li>
                </ul>
              </div>
            </div>

            <div
              v-if="props.guide.notes && props.guide.notes.length > 0"
              class="mt-3 rounded-lg border border-warning/40 bg-warning/5 px-3 py-2.5"
            >
              <div class="flex items-center gap-1.5 text-xs font-semibold text-warning mb-1">
                <ArtSvgIcon icon="ri:lightbulb-line" class="text-sm" />
                <span>Lưu ý quan trọng</span>
              </div>
              <ul class="m-0 pl-4 space-y-0.5 text-xs text-[var(--el-text-color-regular)] list-disc">
                <li v-for="(note, nIdx) in props.guide.notes" :key="nIdx" class="leading-relaxed">
                  {{ note }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </ElCollapseTransition>
  </div>
</template>

<style scoped>
.art-page-guide__card {
  border-left-width: 4px;
  border-left-color: var(--el-color-primary);
}
</style>
