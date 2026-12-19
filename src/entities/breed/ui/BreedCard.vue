<script setup lang="ts">
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { ref } from 'vue'
import type { Breed } from '../model/types'

interface Props {
  breed: Breed
}

const props = defineProps<Props>()
const imageError = ref(false)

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
      <div
        v-if="!imageError"
        class="relative mb-4 aspect-[4/3] overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
      >
        <div
          aria-hidden="true"
          class="absolute inset-0 scale-110 bg-cover bg-center opacity-50 blur-md"
          :style="{ backgroundImage: `url(${breed.imageUrl})` }"
        />
        <img
          class="relative z-10 h-full w-full object-contain"
          :src="breed.imageUrl"
          :alt="`Фото породи ${breed.name}`"
          @error="imageError = true"
        >
      </div>
      <div
        v-else
        class="mb-4 flex aspect-[4/3] items-center justify-center rounded-lg bg-slate-100 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400"
      >
        Фото породи недоступне
      </div>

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
