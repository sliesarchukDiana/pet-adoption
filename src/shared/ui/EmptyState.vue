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
    class="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900"
  >
    <i
      :class="icon"
      class="mb-4 text-4xl text-slate-400 dark:text-slate-500"
      aria-hidden="true"
    />
    <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">
      {{ title }}
    </h2>
    <p
      v-if="description"
      class="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400"
    >
      {{ description }}
    </p>
    <div
      v-if="$slots.actions"
      class="mt-4"
    >
      <slot name="actions" />
    </div>
  </div>
</template>