import { onActivated, onUnmounted, watch, type Ref } from 'vue';

/** Render only after a chart container has a measurable layout. */
export function useChartContainer(container: Ref<HTMLElement | null>, render: () => void) {
  let observer: ResizeObserver | undefined;
  let frame = 0;
  let lastElement: HTMLElement | null = null;
  let lastWidth = 0;
  let lastHeight = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const element = container.value;
      if (!element || !element.clientWidth || !element.clientHeight) {
        lastElement = null;
        return;
      }
      if (
        element &&
        element.clientWidth > 0 &&
        element.clientHeight > 0 &&
        (element !== lastElement ||
          element.clientWidth !== lastWidth ||
          element.clientHeight !== lastHeight)
      ) {
        lastElement = element;
        lastWidth = element.clientWidth;
        lastHeight = element.clientHeight;
        render();
      }
    });
  };
  watch(
    container,
    (element) => {
      observer?.disconnect();
      lastElement = null;
      if (element) {
        observer = new ResizeObserver(schedule);
        observer.observe(element);
        schedule();
      }
    },
    { immediate: true, flush: 'post' }
  );
  onActivated(schedule);
  onUnmounted(() => {
    observer?.disconnect();
    cancelAnimationFrame(frame);
  });
}
