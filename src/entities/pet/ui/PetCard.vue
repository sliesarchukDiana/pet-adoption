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

const GENDER_LABEL: Record<PetGender, string> = {
  male: 'Хлопчик',
  female: 'Дівчинка',
}

const statusMeta = computed(() => STATUS_META[props.pet.status])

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
    class="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
  >
    <div>
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {{ pet.name }}
          </h2>
          <p class="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">
            {{ pet.breedName }}
          </p>
        </div>

        <Tag
          :severity="statusMeta.severity"
          :value="statusMeta.label"
        />
      </div>

      <p class="mt-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">
        {{ pet.description || 'Опис відсутній.' }}
      </p>

      <div class="mt-4 flex flex-wrap gap-2">
        <Tag
          severity="info"
          :value="`Вік: ${formattedAge}`"
        />
        <Tag
          severity="secondary"
          :value="GENDER_LABEL[pet.gender]"
        />
      </div>
    </div>

    <div
      v-if="$slots.actions"
      class="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800"
    >
      <slot
        name="actions"
        :pet="pet"
      />
    </div>
  </article>
</template>
