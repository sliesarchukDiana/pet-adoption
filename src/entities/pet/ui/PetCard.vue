<script setup lang="ts">
import Tag from 'primevue/tag'
import { computed } from 'vue'
import type { Pet, PetGender, PetStatus } from '../model/types'

interface Props {
  pet: Pet
}

const props = defineProps<Props>()

const STATUS_META: Record<PetStatus, { label: string; severity: 'success' | 'warn' | 'secondary' }> = {
  available: { label: 'Доступний', severity: 'success' },
  reserved: { label: 'Заброньований', severity: 'warn' },
  adopted: { label: 'Усиновлений', severity: 'secondary' },
}

const GENDER_META: Record<PetGender, { label: string; icon: string }> = {
  male: { label: 'Хлопчик', icon: 'pi pi-mars' },
  female: { label: 'Дівчинка', icon: 'pi pi-venus' },
}

const statusMeta = computed(() => STATUS_META[props.pet.status])
const genderMeta = computed(() => GENDER_META[props.pet.gender])
const petInitial = computed(() => props.pet.name.trim().charAt(0).toUpperCase() || 'П')

const formattedAge = computed(() => {
  const months = props.pet.ageMonths
  if (months < 12) {
    return `${months} міс.`
  }

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12
  return remainingMonths > 0 ? `${years} р. ${remainingMonths} міс.` : `${years} р.`
})
</script>

<template>
  <article
    class="flex h-full flex-col justify-between rounded-2xl border border-cream-300/90 bg-cream-50 p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300/80 hover:shadow-md dark:border-espresso-700 dark:bg-espresso-900 dark:hover:border-brand-700/70"
  >
    <div>
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 font-display text-lg font-bold text-brand-700 dark:bg-brand-950/80 dark:text-brand-300"
            aria-hidden="true"
          >
            {{ petInitial }}
          </div>
          <div>
            <h2 class="font-display text-lg font-bold leading-snug text-stone-900 dark:text-stone-100">
              {{ pet.name }}
            </h2>
            <p class="mt-0.5 text-sm font-medium text-brand-700 dark:text-brand-400">
              {{ pet.breedName }}
            </p>
          </div>
        </div>

        <Tag
          :severity="statusMeta.severity"
          :value="statusMeta.label"
        />
      </div>

      <p class="mt-4 line-clamp-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
        {{ pet.description || 'Опис відсутній.' }}
      </p>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-cream-200/80 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-espresso-800 dark:text-stone-300">
          <i
            class="pi pi-calendar text-[11px] text-brand-600 dark:text-brand-400"
            aria-hidden="true"
          />
          {{ formattedAge }}
        </span>
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-cream-200/80 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-espresso-800 dark:text-stone-300">
          <i
            :class="genderMeta.icon"
            class="text-[11px] text-brand-600 dark:text-brand-400"
            aria-hidden="true"
          />
          {{ genderMeta.label }}
        </span>
      </div>
    </div>

    <div
      v-if="$slots.actions"
      class="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-cream-200 pt-3.5 dark:border-espresso-800"
    >
      <slot
        name="actions"
        :pet="pet"
      />
    </div>
  </article>
</template>