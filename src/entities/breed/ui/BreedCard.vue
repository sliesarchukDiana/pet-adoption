<script setup lang="ts">
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import type { Breed } from '../model/types'

interface Props {
  breed: Breed
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [id: string]
}>()

function handleSelect(): void {
  emit('select', props.breed.id)
}
</script>

<template>
  <article
    class="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
  >
    <div>
      <div class="flex items-start justify-between gap-3">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {{ breed.name }}
        </h2>
        <div
          v-if="$slots.actions"
          class="shrink-0"
        >
          <slot
            name="actions"
            :breed="breed"
          />
        </div>
      </div>

      <p class="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">
        {{ breed.description || 'Опис породи відсутній.' }}
      </p>

      <div class="mt-4 flex flex-wrap gap-2">
        <Tag
          severity="secondary"
          :value="`Життя: ${breed.lifeSpan.min}–${breed.lifeSpan.max} р.`"
        />
        <Tag
          severity="info"
          :value="`Вага: ${breed.femaleWeight.min}–${breed.maleWeight.max} кг`"
        />
        <Tag
          v-if="breed.hypoallergenic"
          severity="success"
          value="Гіпоалергенна"
        />
      </div>
    </div>

    <div class="mt-5 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
      <Button
        label="Детальніше"
        icon="pi pi-arrow-right"
        icon-pos="right"
        size="small"
        text
        @click="handleSelect"
      />
    </div>
  </article>
</template>