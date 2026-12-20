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
      icon: 'pi pi-clock',
    },
    {
      label: 'Вага (самці)',
      value: `${breed.value.maleWeight.min}–${breed.value.maleWeight.max} кг`,
      icon: 'pi pi-mars',
    },
    {
      label: 'Вага (самки)',
      value: `${breed.value.femaleWeight.min}–${breed.value.femaleWeight.max} кг`,
      icon: 'pi pi-venus',
    },
    {
      label: 'Гіпоалергенність',
      value: breed.value.hypoallergenic ? 'Так' : 'Ні',
      icon: 'pi pi-shield',
    },
    {
      label: 'Група',
      value: groupName.value ?? 'Не вказано',
      icon: 'pi pi-tag',
    },
  ]
})

function goToCatalog(): void {
  void router.push({ name: 'catalog' })
}

function goToPets(): void {
  void router.push({ name: 'pets' })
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
        class="rounded-3xl border border-cream-300/90 bg-cream-50 p-6 shadow-xs sm:p-8 dark:border-espresso-700 dark:bg-espresso-900"
      >
        <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div class="lg:col-span-5">
            <div
              v-if="!imageError"
              class="relative aspect-4/3 overflow-hidden rounded-2xl border border-cream-300/70 bg-cream-200/70 dark:border-espresso-700 dark:bg-espresso-800"
            >
              <div
                aria-hidden="true"
                class="absolute inset-0 scale-110 bg-cover bg-center opacity-40 blur-md"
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
              class="flex aspect-4/3 flex-col items-center justify-center gap-2 rounded-2xl bg-cream-200/70 text-sm text-stone-400 dark:bg-espresso-800 dark:text-stone-500"
            >
              <i
                class="pi pi-image text-3xl"
                aria-hidden="true"
              />
              <span>Фото породи недоступне</span>
            </div>
          </div>

          <div class="lg:col-span-7">
            <div class="flex flex-wrap gap-2">
              <Tag
                v-if="groupName"
                severity="warn"
                :value="groupName"
              />
              <Tag
                :severity="breed.hypoallergenic ? 'success' : 'secondary'"
                :value="breed.hypoallergenic ? 'Гіпоалергенна' : 'Не гіпоалергенна'"
              />
            </div>

            <h2 class="mt-5 font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              Про породу
            </h2>
            <p class="mt-2.5 text-sm leading-7 text-stone-600 sm:text-base dark:text-stone-300">
              {{ breed.description || 'Опис породи відсутній.' }}
            </p>

            <div class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200/80 bg-brand-50/70 p-4 dark:border-brand-900/60 dark:bg-brand-950/40">
              <p class="text-sm text-stone-700 dark:text-stone-300">
                Хочете подарувати дім улюбленцю? Перегляньте тварин, доступних до усиновлення.
              </p>
              <Button
                label="Перейти до тварин"
                icon="pi pi-heart"
                size="small"
                @click="goToPets"
              />
            </div>
          </div>
        </div>

        <dl class="mt-8 grid gap-4 border-t border-cream-200 pt-7 sm:grid-cols-2 lg:grid-cols-3 dark:border-espresso-800">
          <div
            v-for="item in characteristics"
            :key="item.label"
            class="flex items-start gap-3.5 rounded-2xl border border-cream-200 bg-cream-100/70 p-4 dark:border-espresso-800 dark:bg-espresso-800/50"
          >
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-950/80 dark:text-brand-400">
              <i
                :class="item.icon"
                aria-hidden="true"
              />
            </div>
            <div>
              <dt class="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                {{ item.label }}
              </dt>
              <dd class="mt-0.5 text-base font-bold text-stone-900 dark:text-stone-100">
                {{ item.value }}
              </dd>
            </div>
          </div>
        </dl>
      </article>
    </AsyncStateWrapper>
  </section>
</template>