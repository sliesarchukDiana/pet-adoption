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
    class="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-cream-300/90 bg-cream-50 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-brand-300/80 hover:shadow-lg hover:shadow-stone-900/5 dark:border-espresso-700 dark:bg-espresso-900 dark:hover:border-brand-700/70 dark:hover:shadow-black/30"
  >
    <div>
      <div class="relative aspect-4/3 overflow-hidden bg-cream-200/70 dark:bg-espresso-800">
        <template v-if="!imageError">
          <div
            aria-hidden="true"
            class="absolute inset-0 scale-110 bg-cover bg-center opacity-40 blur-md"
            :style="{ backgroundImage: `url(${breed.imageUrl})` }"
          />
          <img
            class="relative z-10 h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
            :src="breed.imageUrl"
            :alt="`Фото породи ${breed.name}`"
            @error="imageError = true"
          >
        </template>
        <div
          v-else
          class="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-stone-400 dark:text-stone-500"
        >
          <i
            class="pi pi-image text-2xl"
            aria-hidden="true"
          />
          <span>Фото недоступне</span>
        </div>

        <div
          v-if="$slots.actions"
          class="absolute top-3 right-3 z-20 rounded-full bg-cream-50/90 shadow-xs backdrop-blur-xs dark:bg-espresso-900/90"
        >
          <slot
            name="actions"
            :breed="breed"
          />
        </div>
      </div>

      <div class="p-5 pb-0">
        <div class="flex items-start justify-between gap-2">
          <h2 class="font-display text-lg font-bold leading-snug text-stone-900 transition-colors group-hover:text-brand-700 dark:text-stone-100 dark:group-hover:text-brand-400">
            {{ breed.name }}
          </h2>
        </div>

        <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
          {{ breed.description || 'Опис породи відсутній.' }}
        </p>

        <div class="mt-4 flex flex-wrap items-center gap-2">
          <span class="inline-flex items-center gap-1.5 rounded-lg bg-cream-200/80 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-espresso-800 dark:text-stone-300">
            <i
              class="pi pi-clock text-[11px] text-brand-600 dark:text-brand-400"
              aria-hidden="true"
            />
            {{ breed.lifeSpan.min }}–{{ breed.lifeSpan.max }} р.
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-lg bg-cream-200/80 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-espresso-800 dark:text-stone-300">
            <i
              class="pi pi-chart-bar text-[11px] text-brand-600 dark:text-brand-400"
              aria-hidden="true"
            />
            {{ breed.femaleWeight.min }}–{{ breed.maleWeight.max }} кг
          </span>
          <Tag
            v-if="breed.hypoallergenic"
            severity="success"
            value="Гіпоалергенна"
          />
        </div>
      </div>
    </div>

    <div class="mt-5 flex justify-end border-t border-cream-200 px-5 py-3 dark:border-espresso-800">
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