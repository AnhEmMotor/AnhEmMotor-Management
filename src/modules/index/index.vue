<script setup lang="ts">
defineOptions({ name: 'AppLayout' });
</script>

<template>
  <div class="resp-page app-layout">
    <aside id="app-sidebar">
      <ArtSidebarMenu />
    </aside>

    <main id="app-main">
      <div id="app-header">
        <ArtHeaderBar />
      </div>
      <div id="app-content">
        <ArtPageContent />
      </div>
      <ArtFooter />
    </main>

    <div id="app-global">
      <ArtGlobalComponent />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use './style';
</style>
