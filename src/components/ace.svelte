<script lang="ts">
  interface Props {
    date?: string;
    roi?: string[];
  }

  let { date = "default", roi = [] }: Props = $props();

  const url = $derived.by(() => {
    const [month = "", day = "", year = ""] = date.split("/");
    const params = new URLSearchParams({
      sc: "TS2",
      period: "roi",
      prod: "imf-par-wav",
      year,
      month: month.padStart(2, "0"),
      day: day.padStart(2, "0"),
      id: "6688.1",
    });
    return `https://tracers-portal.physics.uiowa.edu/teams/flight/SOC/_/survey.html?${params}`;
  });

  let isExpanded = $state(false);
  let hasGrantedAccess = $state(false);
</script>

<svelte:window onkeydown={(e) => e.key === "Escape" && (isExpanded = false)} />

<!-- Backdrop & Outer Wrapper -->
<div
  role={isExpanded ? "dialog" : undefined}
  aria-modal={isExpanded || undefined}
  aria-label={isExpanded ? "Expanded Electric Field Survey" : undefined}
  onclick={(e) =>
    isExpanded && e.target === e.currentTarget && (isExpanded = false)}
  class={isExpanded
    ? "fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
    : "relative w-full h-full"}
>
  <!-- Inner Frame Container -->
  <div
    class={[
      "relative bg-surface-container-lowest overflow-hidden flex flex-col",
      isExpanded
        ? "w-full max-w-[1440px] h-[88vh] border border-outline-variant rounded-sm shadow-2xl"
        : "w-full h-full",
    ]}
  >
    {#if isExpanded}
      <header
        class="flex items-center justify-between px-gutter-md py-2.5 bg-surface-container-low border-b border-outline-variant shrink-0 gap-2"
      >
        <div class="flex items-center gap-gutter-sm">
          <span class="font-title text-title-md text-on-surface">
            Electric Field Survey
          </span>
          {#if date !== "default"}
            <span class="font-mono text-mono-sm text-on-surface-variant">
              {date}
              {roi[0] ? `· ${roi[0]} UTC` : ""}
            </span>
          {/if}
        </div>
      </header>
    {/if}

    {#if !hasGrantedAccess}
      <!-- Credential Gate / Landing State -->
      <div
        class="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4 bg-surface-container-lowest"
      >
        <div
          class="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary"
        >
          <span
            class="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            lock
          </span>
        </div>

        <div class="max-w-md space-y-1">
          <!-- <h3 class="font-title text-title-md text-on-surface"> -->
          <!--   TRACERS Flight SOC Access -->
          <!-- </h3> -->
          <p class="text-body-sm text-on-surface-variant">
            Viewing ACE survey data requires valid TRACERS portal credentials.
          </p>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onclick={() => (hasGrantedAccess = true)}
            class="px-4 py-2 rounded-xs bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-2"
          >
            <span
              class="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              visibility
            </span>
            View ACE Data
          </button>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            class="px-3 py-2 rounded-xs border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary font-label text-label-md transition-colors flex items-center gap-1.5"
            title="Authenticate in a new tab if the embedded login prompt is blocked"
          >
            <span>Open Portal</span>
            <span
              class="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </a>
        </div>
      </div>
    {:else}
      <!-- Expand / Collapse Button (Only shown once iframe is active) -->
      <button
        type="button"
        onclick={() => (isExpanded = !isExpanded)}
        aria-label={isExpanded
          ? "Close expanded view"
          : "Expand Electric Field survey"}
        title={isExpanded ? "Close (Esc)" : "Expand view"}
        class={[
          "z-10 rounded-xs bg-surface-container-lowest/90 backdrop-blur-xs border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors cursor-pointer flex items-center justify-center",
          isExpanded
            ? "absolute top-2 right-3 p-1"
            : "absolute top-2.5 right-2.5 p-1.5 shadow-xs",
        ]}
      >
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">
          {isExpanded ? "close_fullscreen" : "open_in_full"}
        </span>
      </button>

      <!-- Single Iframe Instance -->
      <iframe
        src={url}
        title={`Electric Field (${date} ${roi[0] ?? ""})`}
        class="flex-1 w-full h-full border-0 block"
      ></iframe>
    {/if}
  </div>
</div>
