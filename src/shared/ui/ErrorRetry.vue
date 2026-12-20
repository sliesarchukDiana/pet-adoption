<script setup lang="ts">
import Button from 'primevue/button'

interface Props {
  title?: string
  message?: string
  retryLabel?: string
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  title: 'Не вдалося завантажити дані',
  message: 'Перевірте з’єднання з інтернетом та спробуйте ще раз.',
  retryLabel: 'Спробувати ще раз',
  loading: false,
})

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div
    role="alert"
    class="flex flex-col items-center justify-center rounded-2xl border border-red-200/90 bg-red-50/75 px-6 py-12 text-center dark:border-red-900/60 dark:bg-red-950/30"
  >
    <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/80 dark:text-red-400">
      <i
        class="pi pi-exclamation-triangle text-xl"
        aria-hidden="true"
      />
    </div>
    <h2 class="font-display text-lg font-semibold text-stone-900 dark:text-stone-100">
      {{ title }}
    </h2>
    <p class="mt-1.5 max-w-md text-sm text-stone-600 dark:text-stone-300">
      {{ message }}
    </p>
    <Button
      class="mt-5"
      icon="pi pi-refresh"
      severity="danger"
      outlined
      :label="retryLabel"
      :loading="loading"
      @click="emit('retry')"
    />
  </div>
</template>