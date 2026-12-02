<script setup lang="ts">
defineOptions({ name: 'ArtFooter' });

withDefaults(
  defineProps<{
    isPortal?: boolean;
  }>(),
  {
    isPortal: false,
  }
);
</script>

<template>
  <footer
    class="art-footer w-full py-2.5 px-4 text-xs sm:text-sm border-t transition-colors"
    :class="
      isPortal
        ? 'bg-white/75 dark:bg-slate-900/75 backdrop-blur-md border-white/40 dark:border-white/10'
        : 'bg-[var(--default-bg-color)] border-[var(--el-border-color-lighter)]'
    "
  >
    <div
      class="max-w-[1300px] mx-auto flex items-center justify-center gap-2 text-center text-gray-500 dark:text-gray-400"
    >
      <span>&copy; 2026 CÔNG NGHỆ ĐƯỢC PHÁT TRIỂN BỞI ANHEM TEAM -</span>
      <img
        src="@/assets/images/common/logo.webp"
        alt="AnhEm Motor Logo"
        class="h-7 object-contain"
      />
    </div>
  </footer>
</template>
