<script setup lang="ts">
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { breedRepository, type Breed } from '@/entities/breed'
import { groupRepository, type BreedGroup } from '@/entities/group'
import { useAsyncState } from '@/shared/lib'
import { AsyncStateWrapper, PageHeader } from '@/shared/ui'
import { ToggleFavoriteButton } from '@/features/toggle-favorite'

interface BreedDetailsData {
  breed: Breed
  groupName: string | null
}

const route = useRoute()
const router = useRouter()

const breedId = computed(() => String(route.params.id ?? ''))
const imageError = ref(false)

const {
  data,
  loading,
  error,
  execute,
  retry,
} = useAsyncState<BreedDetailsData, [string]>(async (id) => {
  if (!id) {
    throw new Error('Не вказано ідентифікатор породи')
  }

  const [breed, groups] = await Promise.all([
    breedRepository.getBreedById(id),
    groupRepository.getGroups().catch((): BreedGroup[] => []),
  ])

  const groupName = breed.groupId
    ? (groups.find((group) => group.id === breed.groupId)?.name ?? null)
    : null

  return {
    breed,
    groupName,
  }
})

watch(breedId, (id) => {
  imageError.value = false
  void execute(id)
}, { immediate: true })

const breed = computed(() => data.value?.breed ?? null)
const groupName = computed(() => data.value?.groupName ?? null)
const isEmpty = computed(() => !loading.value && !error.value && breed.value === null)

const characteristics = computed(() => {
  if (!breed.value) {
    return []
  }

  return [
    {
      label: 'Тривалість життя',
      value: `${breed.value.lifeSpan.min}–${breed.value.lifeSpan.max} р.`,
    },
    {
      label: 'Вага (самці)',
      value: `${breed.value.maleWeight.min}–${breed.value.maleWeight.max} кг`,
    },
    {
      label: 'Вага (самки)',
      value: `${breed.value.femaleWeight.min}–${breed.value.femaleWeight.max} кг`,
    },
    {
      label: 'Гіпоалергенність',
      value: breed.value.hypoallergenic ? 'Так' : 'Ні',
    },
    {
      label: 'Група',
      value: groupName.value ?? 'Не вказано',
    },
  ]
})

function goToCatalog(): void {
  void router.push({ name: 'catalog' })
}
</script>

<template>
  <section>
    <PageHeader
      :title="breed?.name ?? 'Деталі породи'"
      :subtitle="groupName ? `Група: ${groupName}` : undefined"
    >
      <template #actions>
        <ToggleFavoriteButton
          v-if="breed"
          :breed="breed"
          show-label
        />
        <Button
          label="Назад до каталогу"
          icon="pi pi-arrow-left"
          severity="secondary"
          outlined
          size="small"
          @click="goToCatalog"
        />
      </template>
    </PageHeader>

    <AsyncStateWrapper
      :loading="loading"
      :error="error"
      :is-empty="isEmpty"
      empty-title="Породу не знайдено"
      empty-description="На жаль, інформація про цю породу відсутня."
      @retry="retry"
    >
      <article
        v-if="breed"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div
          v-if="!imageError"
          class="relative mb-6 h-72 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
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
          class="mb-6 flex h-72 items-center justify-center rounded-lg bg-slate-100 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400"
        >
          Фото породи недоступне
        </div>

        <div class="flex flex-wrap gap-2">
          <Tag
            v-if="groupName"
            severity="info"
            :value="groupName"
          />
          <Tag
            :severity="breed.hypoallergenic ? 'success' : 'secondary'"
            :value="breed.hypoallergenic ? 'Гіпоалергенна' : 'Не гіпоалергенна'"
          />
        </div>

        <div class="mt-5">
          <h2 class="text-base font-semibold text-slate-900 dark:text-slate-100">
            Опис
          </h2>
          <p class="mt-2 leading-relaxed text-slate-600 dark:text-slate-400">
            {{ breed.description || 'Опис породи відсутній.' }}
          </p>
        </div>

        <dl class="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800">
          <div
            v-for="item in characteristics"
            :key="item.label"
            class="rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50"
          >
            <dt class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {{ item.label }}
            </dt>
            <dd class="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
              {{ item.value }}
            </dd>
          </div>
        </dl>
      </article>
    </AsyncStateWrapper>
  </section>
</template>
