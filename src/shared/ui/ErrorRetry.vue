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
    class="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/70 px-6 py-10 text-center dark:border-red-900/60 dark:bg-red-950/30"
  >
    <i
      class="pi pi-exclamation-triangle mb-3 text-3xl text-red-500 dark:text-red-400"
      aria-hidden="true"
    />
    <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">
      {{ title }}
    </h2>
    <p class="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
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