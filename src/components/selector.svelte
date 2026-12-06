<script lang="ts">
  import { onMount } from "svelte";
  import FieldLineModelTabs from "./FieldLines.svelte";
  import ElectricChart from "./electric_chart.svelte";
  import Ace from "./ace.svelte";

  type RoiRange = [string, string];

  interface Props {
    initialData?: Record<string, RoiRange[]>;
  }

  let { initialData = {} }: Props = $props();

  let roiByDate = $state<Record<string, RoiRange[]>>(initialData);
  let selectedDate = $state<string>(Object.keys(initialData)[0] ?? "");
  let selectedRoiIndex = $state<number | null>(null);
  let isShrunk = $state<boolean>(false);

  const dates = $derived(Object.keys(roiByDate));
  const currentRois = $derived(roiByDate[selectedDate] ?? []);
  const activeRoi = $derived(
    selectedRoiIndex !== null ? (currentRois[selectedRoiIndex] ?? null) : null,
  );
  function formatRoi([start, end]: RoiRange): string {
    return `${start} – ${end} UTC`;
  }

  function parseTimeSeconds(timeStr: string): number {
    const parts = timeStr.trim().split(":");
    if (parts.length !== 3) {
      throw new Error(`Invalid time format "${timeStr}". Expected "HH:MM:SS".`);
    }

    const [hours, minutes, seconds] = parts.map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes) || Number.isNaN(seconds)) {
      throw new Error(`Non-numeric time value in "${timeStr}".`);
    }

    return hours * 3600 + minutes * 60 + seconds;
  }

  function getRoiDurationMinutes([start, end]: RoiRange): number {
    if (!start || !end) return 0;

    let diffSec = parseTimeSeconds(end) - parseTimeSeconds(start);

    // Handle ROIs that cross midnight UTC
    if (diffSec < 0) {
      diffSec += 86_400;
    }

    return Number((diffSec / 60).toFixed(2));
  }

  function selectRoi(index: number) {
    if (!currentRois[index]) return;
    selectedRoiIndex = index;
    isShrunk = true;
  }

  function handleDateChange(newDate: string, autoSelectFirst = false) {
    selectedDate = newDate;
    selectedRoiIndex = null;

    if (autoSelectFirst && (roiByDate[newDate]?.length ?? 0) > 0) {
      selectedRoiIndex = 0;
      isShrunk = true;
    }
  }

  const baseUrl = import.meta.env.BASE_URL;
  onMount(async () => {
    try {
      const response = await fetch(`/TRACERS_MAP/dates.json`, {
        cache: "no-cache",
      });
      if (!response.ok) return;
      const freshData: Record<string, RoiRange[]> = await response.json();
      roiByDate = freshData;

      const freshDates = Object.keys(freshData);
      if (!freshDates.includes(selectedDate)) {
        selectedDate = freshDates[0] ?? "";
      }
    } catch {
      // Retain initialData if fetch fails
    }
  });
</script>

<svelte:head>
  <title>TRACERS — Date &amp; ROI Time Selector</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link
    rel="preconnect"
    href="https://fonts.gstatic.com"
    crossorigin="anonymous"
  />
  <link
    href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400&family=Space+Grotesk:wght@400..700&family=Space+Mono:wght@400;700&display=swap"
    rel="stylesheet"
  />
  <link
    href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
    rel="stylesheet"
  />
</svelte:head>

<div
  class="w-full min-h-screen flex flex-col bg-surface text-on-surface antialiased selection:bg-surface-variant selection:text-on-surface"
>
  <!-- Minimal Monochrome Header -->
  <header
    class="bg-surface-container-lowest border-b border-outline-variant sticky top-0 z-30"
  >
    <div
      class="max-w-[1680px] mx-auto px-gutter-md py-3 flex items-center justify-between gap-gutter-md"
    >
      <div class="flex items-center gap-gutter-sm">
        <a
          href={`${baseUrl}/`}
          class="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change ease-state-change pb-0.5"
        >
          Back
        </a>
      </div>

      <nav
        aria-label="Primary Navigation"
        class="flex items-center gap-gutter-md"
      ></nav>
    </div>
  </header>

  <!-- Main Workspace -->
  <main
    class={[
      "flex-1 w-full mx-auto flex flex-col transition-all duration-surface-enter ease-surface-enter",
      isShrunk
        ? "max-w-[1680px] px-gutter-md py-gutter-md gap-gutter-md"
        : "max-w-[720px] px-page-margin py-section gap-gutter-xl",
    ]}
  >
    <!-- Selector Shell -->
    <div class="flex flex-col gap-gutter-lg">
      {#if isShrunk}
        <!-- Shrunk Compact Toolbar -->
        <div
          class="bg-surface-container-lowest border border-outline-variant rounded-sm px-gutter-md py-2.5 flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div class="flex flex-wrap items-center gap-gutter-md">
            <div class="flex items-center gap-gutter-xs">
              <span
                class="font-label text-label-sm uppercase text-on-surface-variant"
                >Date</span
              >
              <select
                aria-label="Compact Date Selection"
                value={selectedDate}
                onchange={(e) => handleDateChange(e.currentTarget.value, true)}
                class="bg-surface-container-low border border-outline-variant rounded-xs px-2.5 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-0 cursor-pointer"
              >
                {#each dates as date (date)}
                  <option value={date}>{date}</option>
                {/each}
              </select>
            </div>

            <span class="text-outline-variant" aria-hidden="true">/</span>

            <div class="flex items-center gap-gutter-xs">
              <span
                class="font-label text-label-sm uppercase text-on-surface-variant"
                >ROI</span
              >
              <select
                aria-label="Compact ROI Selection"
                value={selectedRoiIndex ?? 0}
                onchange={(e) => selectRoi(Number(e.currentTarget.value))}
                class="bg-surface-container-low border border-outline-variant rounded-xs px-2.5 py-1 font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-0 cursor-pointer"
              >
                {#each currentRois as range, index (index)}
                  {@const durationMins = getRoiDurationMinutes(range)}
                  <option value={index}>
                    {formatRoi(range)} ({durationMins} min)
                  </option>
                {/each}
              </select>
            </div>
          </div>
        </div>
      {:else}
        <!-- Expanded Selector View -->
        <div class="flex flex-col gap-gutter-xl">
          <!-- Step 1: Date Dropdown -->
          <section
            aria-label="Date Selection"
            class="bg-surface-container-lowest border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-sm"
          >
            <label
              for="date-select"
              class="font-title text-title-md text-on-surface"
            >
              Date
            </label>
            <select
              id="date-select"
              value={selectedDate}
              onchange={(e) => handleDateChange(e.currentTarget.value, false)}
              class="w-full bg-surface-container-low border border-outline-variant rounded-sm px-4 py-3 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-0 cursor-pointer"
            >
              {#each dates as date (date)}
                <option value={date}>{date}</option>
              {/each}
            </select>
          </section>

          <!-- Step 2: ROI (Time Only) -->
          <section
            aria-label="ROI Time Selection"
            class="flex flex-col gap-gutter-md"
          >
            <h2
              class="font-title text-title-md text-on-surface border-b border-outline-variant pb-3"
            >
              ROI (Time)
            </h2>

            <div class="grid grid-cols-1 gap-gutter-sm">
              {#each currentRois as range, index (index)}
                {@const durationMins = getRoiDurationMinutes(range)}
                <button
                  type="button"
                  onclick={() => selectRoi(index)}
                  class={[
                    "w-full text-left bg-surface-container-lowest border rounded-sm px-gutter-md py-4 flex items-center justify-between gap-gutter-md hover:border-primary hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change cursor-pointer",
                    index === selectedRoiIndex
                      ? "border-primary bg-surface-container-low"
                      : "border-outline-variant",
                  ]}
                >
                  <div class="flex items-center gap-gutter-sm">
                    <span
                      class="font-mono text-mono-md text-on-surface tabular-nums"
                    >
                      {formatRoi(range)}
                    </span>
                    <span
                      class="font-mono text-mono-sm text-on-surface-variant px-2 py-0.5 rounded-xs bg-surface-container-low border border-outline-variant tabular-nums"
                    >
                      {durationMins} min
                    </span>
                  </div>
                  <span
                    class="material-symbols-outlined text-[18px] text-primary"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </button>
              {/each}
            </div>
          </section>
        </div>
      {/if}
    </div>

    <!-- Inline Rendered ROI Component -->
    {#if activeRoi && selectedRoiIndex !== null}
      {@const activeDuration = getRoiDurationMinutes(activeRoi)}
      <section
        aria-label="Active ROI Observatory Component"
        class="flex flex-col w-full gap-gutter-md bg-surface-container-lowest border border-outline-variant rounded-sm p-gutter-md"
      >
        <div
          class="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-3"
        >
          <div class="flex items-center gap-gutter-sm">
            <span
              class="font-mono text-mono-sm px-2 py-0.5 rounded-xs bg-primary text-on-primary font-bold"
            >
              ROI #{selectedRoiIndex + 1}
            </span>
          </div>
        </div>

        <div class="w-full grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <!-- Row 1: Electric field chart (Full Width) -->
          <article
            class="md:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col"
          >
            <header
              class="px-gutter-md py-2.5 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-sm"
            >
              <div class="flex items-center gap-gutter-xs">
                <!-- <span -->
                <!--   class="material-symbols-outlined text-[16px] text-primary" -->
                <!--   aria-hidden="true" -->
                <!-- > -->
                <!--   layers -->
                <!-- </span> -->
                <h2 class="font-title text-title-md text-on-surface">
                  Electric field
                </h2>
              </div>
            </header>
            <div
              id="panel-combined"
              class="relative w-full h-[360px] bg-surface-container-lowest overflow-hidden"
            >
              <ElectricChart date={selectedDate} roi={activeRoi} />
            </div>
          </article>

          <!-- Row 2, Col 1: Magnetic field lines -->
          <article
            class="bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col"
          >
            <header
              class="px-gutter-md py-2.5 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-sm"
            >
              <div class="flex items-center gap-gutter-xs">
                <!-- <span -->
                <!--   class="material-symbols-outlined text-[16px] text-primary" -->
                <!--   aria-hidden="true" -->
                <!-- > -->
                <!--   electric_bolt -->
                <!-- </span> -->
                <h2 class="font-title text-title-md text-on-surface">
                  Magnetic field lines
                </h2>
              </div>
            </header>
            <div
              id="panel-efield"
              class="relative w-full h-[360px] bg-surface-container-lowest overflow-hidden"
            >
              <FieldLineModelTabs date={selectedDate} roi={activeRoi} />
            </div>
          </article>

          <!-- Row 2, Col 2: Electric field map -->
          <article
            class="bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col"
          >
            <header
              class="px-gutter-md py-2.5 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-sm"
            >
              <div class="flex items-center gap-gutter-xs">
                <h2 class="font-title text-title-md text-on-surface">
                  Electric Field map
                </h2>
              </div>
            </header>
            <div
              id="panel-fieldlines"
              class="relative w-full h-[360px] bg-surface-container-lowest overflow-hidden"
            >
              <FieldLineModelTabs
                date={selectedDate}
                roi={activeRoi}
                map_type="electric_map"
              />
            </div>
          </article>

          <!-- Row 3: ACE (Full Width) -->
          <article
            class="md:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden flex flex-col"
          >
            <header
              class="px-gutter-md py-2.5 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-sm"
            >
              <div class="flex items-center gap-gutter-xs">
                <h2 class="font-title text-title-md text-on-surface">ACE</h2>
              </div>
            </header>
            <div
              id="panel-magnetopause"
              class="relative w-full h-[360px] bg-surface-container-lowest overflow-hidden"
            >
              <Ace date={selectedDate} />
            </div>
          </article>
        </div>
      </section>
    {/if}
  </main>
</div>

<style>
  :global(.material-symbols-outlined),
  :global(.material-symbols-rounded),
  :global(.material-symbols-sharp),
  :global(.material-icons) {
    display: inline-block;
    width: 1em;
    height: 1em;
    line-height: 1 !important;
    box-sizing: content-box;
    overflow: hidden;
    white-space: nowrap;
    direction: ltr;
    vertical-align: middle;
  }
</style>
