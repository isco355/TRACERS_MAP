<script lang="ts">
  interface Props {
    date?: string;
    roi?: string[];
    map_type?: string;
  }

  let { date = "default", roi = [] }: Props = $props();

  let r_date = $derived(date.replaceAll("/", "_"));
  let r_time = $derived(roi[0]?.replaceAll(":", "_") ?? "");

  let imageSrc = $derived(
    `https://firebasestorage.googleapis.com/v0/b/db-web-portfolio.appspot.com/o/cusp%2Felectric_field%2F${r_date}_${r_time}.png?alt=media`,
  );

  let isExpanded = $state(false);

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && isExpanded) {
      isExpanded = false;
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- Inline Image Viewport -->
<div
  class="group relative w-full h-full bg-surface-container-lowest overflow-hidden flex items-center justify-center"
>
  <img
    src={imageSrc}
    alt={`Electric Field (${date} ${roi[0] ?? ""})`}
    class="w-full h-full object-contain block cursor-zoom-in"
    onclick={() => (isExpanded = true)}
  />

  <!-- Floating Expand Button -->
  <button
    type="button"
    onclick={() => (isExpanded = true)}
    aria-label="Expand Electric Field image"
    title="Expand image"
    class="absolute top-2.5 right-2.5 p-1.5 rounded-xs bg-surface-container-lowest/90 backdrop-blur-xs border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors cursor-pointer flex items-center justify-center shadow-xs"
  >
    <span class="material-symbols-outlined text-[16px]" aria-hidden="true">
      open_in_full
    </span>
  </button>
</div>

<!-- Expanded Modal Overlay -->
{#if isExpanded}
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Expanded Electric Field Image"
    class="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
    onclick={(e) => {
      if (e.target === e.currentTarget) isExpanded = false;
    }}
  >
    <div
      class="w-full max-w-[1440px] h-[88vh] bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col shadow-2xl"
    >
      <!-- Modal Header -->
      <div
        class="flex items-center justify-between px-gutter-md py-2.5 bg-surface-container-low border-b border-outline-variant shrink-0 gap-2"
      >
        <div class="flex items-center gap-gutter-sm">
          <span class="font-title text-title-md text-on-surface">
            Electric Field
          </span>
          {#if date !== "default"}
            <span class="font-mono text-mono-sm text-on-surface-variant">
              {date}
              {roi[0] ? `· ${roi[0]} UTC` : ""}
            </span>
          {/if}
        </div>

        <!-- Close Button -->
        <button
          type="button"
          onclick={() => (isExpanded = false)}
          aria-label="Close expanded image"
          title="Close (Esc)"
          class="p-1 rounded-xs bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors cursor-pointer flex items-center justify-center"
        >
          <span
            class="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            close_fullscreen
          </span>
        </button>
      </div>

      <!-- Modal Image Viewport -->
      <div
        class="relative flex-1 w-full bg-surface-container-lowest overflow-hidden flex items-center justify-center p-4"
      >
        <img
          src={imageSrc}
          alt={`Expanded Electric Field (${date} ${roi[0] ?? ""})`}
          class="w-full h-full object-contain block"
        />
      </div>
    </div>
  </div>
{/if}
