<script lang="ts">
  interface Props {
    date?: string;
    roi?: string[];
    map_type?: string;
  }

  let {
    date = "default",
    roi = [],
    map_type = "field_lines",
  }: Props = $props();

  let r_date = $derived(date.replaceAll("/", "_"));
  let r_time = $derived(roi[0]?.replaceAll(":", "_") ?? "");

  // Must be $derived so iframeSrc updates whenever date, roi, or map_type changes

  const models = $derived([
    {
      id: "t89",
      label: "T89",
      iframeSrc: `https://firebasestorage.googleapis.com/v0/b/db-web-portfolio.appspot.com/o/cusp%2F${map_type}%2F${r_date}_${r_time}_t89_scene.html?alt=media`,
    },
    {
      id: "t96",
      label: "T96",
      iframeSrc: `https://firebasestorage.googleapis.com/v0/b/db-web-portfolio.appspot.com/o/cusp%2F${map_type}%2F${r_date}_${r_time}_t96_scene.html?alt=media`,
    },
    {
      id: "t01",
      label: "T01",
      iframeSrc: `https://firebasestorage.googleapis.com/v0/b/db-web-portfolio.appspot.com/o/cusp%2F${map_type}%2F${r_date}_${r_time}_t01_scene.html?alt=media`,
    },
    {
      id: "t04",
      label: "T04",
      iframeSrc: `https://firebasestorage.googleapis.com/v0/b/db-web-portfolio.appspot.com/o/cusp%2F${map_type}%2F${r_date}_${r_time}_t04_scene.html?alt=media`,
    },
  ]);

  let activeModelId = $state("t89");
  let isExpanded = $state(false);

  const activeModel = $derived(
    models.find((m) => m.id === activeModelId) ?? models[0],
  );

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && isExpanded) {
      isExpanded = false;
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="w-full h-full flex flex-col">
  <!-- Tab Bar -->
  <div
    role="tablist"
    aria-label="Magnetic Field Models"
    class="flex items-center justify-between px-gutter-md py-1.5 bg-surface-container-low border-b border-outline-variant shrink-0 gap-2"
  >
    <span class="font-mono text-mono-sm text-on-surface-variant">Model</span>

    <div class="flex items-center gap-2">
      <div class="flex items-center gap-1">
        {#each models as model (model.id)}
          {@const isActive = model.id === activeModel?.id}
          <button
            type="button"
            role="tab"
            aria-selected={isActive}
            onclick={() => (activeModelId = model.id)}
            class={[
              "font-mono text-mono-sm px-2.5 py-0.5 rounded-xs border transition-colors cursor-pointer",
              isActive
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:text-on-surface",
            ]}
          >
            {model.label}
          </button>
        {/each}
      </div>

      <!-- Expand Modal Button -->
      <button
        type="button"
        onclick={() => (isExpanded = true)}
        aria-label="Expand model view"
        title="Expand view"
        class="p-1 rounded-xs bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors cursor-pointer flex items-center justify-center"
      >
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">
          open_in_full
        </span>
      </button>
    </div>
  </div>

  <!-- Inline Model Viewport -->
  {#if activeModel && !isExpanded}
    <div
      class="relative flex-1 w-full bg-surface-container-lowest overflow-hidden"
    >
      <iframe
        src={activeModel.iframeSrc}
        class="w-full h-full border-0 block"
        title={`Magnetic Field Lines (${activeModel.label})`}
      ></iframe>
    </div>
  {/if}
</div>

<!-- Expanded Modal Overlay -->
{#if isExpanded && activeModel}
  <div
    role="dialog"
    aria-modal="true"
    aria-label={`Expanded ${activeModel.label} Model View`}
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
        class="flex flex-wrap items-center justify-between px-gutter-md py-2.5 bg-surface-container-low border-b border-outline-variant shrink-0 gap-2"
      >
        <div class="flex items-center gap-gutter-sm">
          <span class="font-title text-title-md text-on-surface">
            {map_type === "electric_map"
              ? "Electric Map"
              : map_type === "combined"
                ? "Combined Cusp Model"
                : "Magnetic Field Lines"}
          </span>
          {#if date !== "default"}
            <span class="font-mono text-mono-sm text-on-surface-variant">
              {date}
              {roi[0] ? `· ${roi[0]} UTC` : ""}
            </span>
          {/if}
        </div>

        <div class="flex items-center gap-3">
          <!-- Model Switcher Inside Modal -->
          <div
            role="tablist"
            aria-label="Expanded Magnetic Field Models"
            class="flex items-center gap-1"
          >
            {#each models as model (model.id)}
              {@const isActive = model.id === activeModel?.id}
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onclick={() => (activeModelId = model.id)}
                class={[
                  "font-mono text-mono-sm px-2.5 py-0.5 rounded-xs border transition-colors cursor-pointer",
                  isActive
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:text-on-surface",
                ]}
              >
                {model.label}
              </button>
            {/each}
          </div>

          <!-- Close Button -->
          <button
            type="button"
            onclick={() => (isExpanded = false)}
            aria-label="Close expanded view"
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
      </div>

      <!-- Modal Viewport -->
      <div
        class="relative flex-1 w-full bg-surface-container-lowest overflow-hidden"
      >
        <iframe
          src={activeModel.iframeSrc}
          class="w-full h-full border-0 block"
          title={`Expanded Magnetic Field Lines (${activeModel.label})`}
        ></iframe>
      </div>
    </div>
  </div>
{/if}
