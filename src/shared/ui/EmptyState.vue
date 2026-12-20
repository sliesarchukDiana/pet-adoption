<script setup lang="ts">
interface Props {
  title?: string
  description?: string
  icon?: string
}

withDefaults(defineProps<Props>(), {
  title: 'Нічого не знайдено',
  description: 'Спробуйте змінити параметри пошуку або фільтрації.',
  icon: 'pi pi-inbox',
})
</script>

<template>
  <div
    class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-cream-300 bg-cream-50/90 px-6 py-14 text-center dark:border-espresso-700 dark:bg-espresso-900/70"
  >
    <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100/80 text-brand-700 dark:bg-brand-950/70 dark:text-brand-400">
      <i
        :class="icon"
        class="text-2xl"
        aria-hidden="true"
      />
    </div>
    <h2 class="font-display text-lg font-semibold text-stone-900 dark:text-stone-100">
      {{ title }}
    </h2>
    <p
      v-if="description"
      class="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600 dark:text-stone-400"
    >
      {{ description }}
    </p>
    <div
      v-if="$slots.actions"
      class="mt-5"
    >
      <slot name="actions" />
    </div>
  </div>
</template>