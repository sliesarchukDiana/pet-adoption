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
    class="group flex h-full flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700"
  >
    <div>
      <div
        v-if="!imageError"
        class="relative mb-4 aspect-4/3 overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800"
      >
        <div
          aria-hidden="true"
          class="absolute inset-0 scale-110 bg-cover bg-center opacity-45 blur-md"
          :style="{ backgroundImage: `url(${breed.imageUrl})` }"
        />
        <img
          class="relative z-10 h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          :src="breed.imageUrl"
          :alt="`Фото породи ${breed.name}`"
          @error="imageError = true"
        >
      </div>
      <div
        v-else
        class="mb-4 flex aspect-4/3 flex-col items-center justify-center gap-2 rounded-xl bg-stone-100 text-sm text-stone-400 dark:bg-stone-800 dark:text-stone-500"
      >
        <i
          class="pi pi-image text-2xl"
          aria-hidden="true"
        />
        <span>Фото недоступне</span>
      </div>

      <div class="flex items-start justify-between gap-3">
        <h2 class="text-lg font-semibold leading-snug text-stone-900 dark:text-stone-100">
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

      <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
        {{ breed.description || 'Опис породи відсутній.' }}
      </p>

      <div class="mt-4 flex flex-wrap gap-1.5">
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

    <div class="mt-5 flex justify-end border-t border-stone-100 pt-3 dark:border-stone-800">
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