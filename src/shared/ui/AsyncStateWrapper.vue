<script setup lang="ts">
import ProgressSpinner from 'primevue/progressspinner'
import EmptyState from './EmptyState.vue'
import ErrorRetry from './ErrorRetry.vue'

interface Props {
  loading: boolean
  error: string | null
  isEmpty?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

withDefaults(defineProps<Props>(), {
  isEmpty: false,
  emptyTitle: 'Нічого не знайдено',
  emptyDescription: 'Дані за вашим запитом відсутні.',
})

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div>
    <template v-if="loading">
      <slot name="loading">
        <div
          class="flex min-h-48 items-center justify-center py-12"
          aria-busy="true"
          aria-live="polite"
        >
          <ProgressSpinner
            :stroke-width="4"
            aria-label="Завантаження"
          />
        </div>
      </slot>
    </template>

    <template v-else-if="error">
      <slot
        name="error"
        :error="error"
        :retry="() => emit('retry')"
      >
        <ErrorRetry
          :message="error"
          @retry="emit('retry')"
        />
      </slot>
    </template>

    <template v-else-if="isEmpty">
      <slot name="empty">
        <EmptyState
          :title="emptyTitle"
          :description="emptyDescription"
        />
      </slot>
    </template>

    <template v-else>
      <slot />
    </template>
  </div>
</template>