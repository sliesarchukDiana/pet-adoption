<script setup lang="ts">
interface Props {
  title: string
  subtitle?: string
}

defineProps<Props>()
</script>

<template>
  <header class="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 class="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-stone-100">
        {{ title }}
      </h1>
      <p
        v-if="subtitle"
        class="mt-1.5 text-sm text-stone-600 dark:text-stone-400"
      >
        {{ subtitle }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="flex shrink-0 flex-wrap items-center gap-2"
    >
      <slot name="actions" />
    </div>
  </header>
</template>