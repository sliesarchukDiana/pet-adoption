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
    class="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center dark:border-stone-700 dark:bg-stone-900"
  >
    <i
      :class="icon"
      class="mb-4 text-4xl text-stone-400 dark:text-stone-500"
      aria-hidden="true"
    />
    <h2 class="text-lg font-semibold text-stone-900 dark:text-stone-100">
      {{ title }}
    </h2>
    <p
      v-if="description"
      class="mt-1 max-w-md text-sm text-stone-600 dark:text-stone-400"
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