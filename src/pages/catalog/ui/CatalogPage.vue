<script setup lang="ts">
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Paginator from 'primevue/paginator'
import Select from 'primevue/select'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import { useToast } from 'primevue/usetoast'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { breedRepository, BreedCard, type Breed } from '@/entities/breed'
import { groupRepository, type BreedGroup } from '@/entities/group'
import { AsyncStateWrapper } from '@/shared/ui'
import { useAsyncState, useDebounce } from '@/shared/lib'
import { ToggleFavoriteButton } from '@/features/toggle-favorite'

const PAGE_SIZE = 12

const route = useRoute()
const router = useRouter()
const toast = useToast()

const searchInput = ref(String(route.query.search ?? ''))
const selectedGroup = ref(String(route.query.group ?? ''))
const selectedSort = ref(String(route.query.sort ?? ''))
const groups = ref<BreedGroup[]>([])
const groupsLoading = ref(false)
const groupsError = ref(false)

const groupOptions = computed(() => [
  { label: 'Усі групи', value: '' },
  ...groups.value.map((group) => ({ label: group.name, value: group.id })),
])

const sortOptions = [
  { label: 'Без сортування', value: '' },
  { label: 'Назва: А-Я', value: 'name-asc' },
  { label: 'Назва: Я-А', value: 'name-desc' },
  { label: 'Тривалість життя: за зростанням', value: 'life-asc' },
  { label: 'Тривалість життя: за спаданням', value: 'life-desc' },
]

const currentPage = computed(() => {
  const page = Number(route.query.page)
  return Number.isInteger(page) && page > 0 ? page : 1
})

const {
  data,
  loading,
  error,
  execute,
  retry,
} = useAsyncState<Breed[]>(() => breedRepository.getAllBreeds())

const breeds = computed(() => data.value ?? [])
const debouncedSearch = useDebounce(searchInput)

const filteredBreeds = computed(() => {
  const search = debouncedSearch.value.trim().toLocaleLowerCase()
  const result = breeds.value.filter((breed) => {
    const matchesSearch = !search || breed.name.toLocaleLowerCase().includes(search)
    const matchesGroup = !selectedGroup.value || breed.groupId === selectedGroup.value

    return matchesSearch && matchesGroup
  })

  return [...result].sort((firstBreed, secondBreed) => {
    switch (selectedSort.value) {
      case 'name-asc':
        return firstBreed.name.localeCompare(secondBreed.name)
      case 'name-desc':
        return secondBreed.name.localeCompare(firstBreed.name)
      case 'life-asc':
        return firstBreed.lifeSpan.min - secondBreed.lifeSpan.min
      case 'life-desc':
        return secondBreed.lifeSpan.min - firstBreed.lifeSpan.min
      default:
        return 0
    }
  })
})

const visibleBreeds = computed(() => {
  const start = (normalizedPage.value - 1) * PAGE_SIZE
  return filteredBreeds.value.slice(start, start + PAGE_SIZE)
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredBreeds.value.length / PAGE_SIZE)))
const normalizedPage = computed(() => Math.min(currentPage.value, totalPages.value))

const pagination = computed(() => {
  const totalRecords = filteredBreeds.value.length

  return {
    currentPage: normalizedPage.value,
    totalPages: totalPages.value,
    totalRecords,
    nextPage: normalizedPage.value < totalPages.value ? normalizedPage.value + 1 : null,
  }
})

const isEmpty = computed(() => !loading.value && !error.value && filteredBreeds.value.length === 0)
const hasActiveFilters = computed(() => Boolean(
    route.query.search || route.query.group || route.query.sort || Number(route.query.page) > 1,
))

watch([totalPages, () => data.value], () => {
  if (data.value && currentPage.value !== normalizedPage.value) {
    void router.replace({
      query: {
        ...route.query,
        page: String(normalizedPage.value),
      },
    })
  }
})

function updateQuery(key: string, value: string): void {
  const query = { ...route.query }

  if (value) {
    query[key] = value
  } else {
    delete query[key]
  }

  query.page = '1'
  void router.push({ query })
}

function resetFilters(): void {
  void router.push({ query: {} })
}

watch(debouncedSearch, (value) => {
  const currentSearch = String(route.query.search ?? '')
  if (value !== currentSearch) {
    updateQuery('search', value)
  }
})

watch(selectedGroup, (value) => {
  const currentGroup = String(route.query.group ?? '')
  if (value !== currentGroup) {
    updateQuery('group', value)
  }
})

watch(selectedSort, (value) => {
  const currentSort = String(route.query.sort ?? '')
  if (value !== currentSort) {
    updateQuery('sort', value)
  }
})

watch(() => route.query.search, (value) => {
  const search = String(value ?? '')
  if (search !== searchInput.value) {
    searchInput.value = search
  }
})

watch(() => route.query.group, (value) => {
  const group = String(value ?? '')
  if (group !== selectedGroup.value) {
    selectedGroup.value = group
  }
})

watch(() => route.query.sort, (value) => {
  const sort = String(value ?? '')
  if (sort !== selectedSort.value) {
    selectedSort.value = sort
  }
})

async function loadGroups(): Promise<void> {
  groupsLoading.value = true
  groupsError.value = false

  try {
    groups.value = await groupRepository.getGroups()
  } catch {
    groups.value = []
    groupsError.value = true
    toast.add({
      severity: 'error',
      summary: 'Не вдалося завантажити групи',
      detail: 'Спробуйте завантажити групи ще раз.',
      life: 4000,
    })
  } finally {
    groupsLoading.value = false
  }
}

function handlePageChange(event: { page: number }): void {
  const page = event.page + 1

  void router.push({
    query: {
      ...route.query,
      page: String(page),
    },
  })
}

function openBreedDetails(id: string): void {
  void router.push({ name: 'breed-details', params: { id } })
}

function goToPets(): void {
  void router.push({ name: 'pets' })
}

function goToAdoption(): void {
  void router.push({ name: 'adoption' })
}

onMounted(() => {
  void loadGroups()
  void execute()
})
</script>

<template>
  <section>
    <div
      class="relative mb-8 overflow-hidden rounded-3xl border border-brand-200/80 bg-gradient-to-br from-brand-50 via-cream-50 to-amber-50/70 p-6 shadow-xs sm:p-8 dark:border-espresso-700 dark:from-espresso-900 dark:via-espresso-900 dark:to-espresso-900/50"
    >
      <div class="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800 dark:bg-brand-950/90 dark:text-brand-300">
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              class="h-4 w-4 rounded-xs"
            >
            Каталог порід та усиновлення
          </span>
          <h1 class="mt-3 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl dark:text-stone-100">
            Знайдіть свого ідеального друга
          </h1>
          <p class="mt-2.5 text-sm leading-relaxed text-stone-600 sm:text-base dark:text-stone-300">
            Досліджуйте особливості порід, зберігайте улюблених та подавайте заявку на усиновлення тварин, які чекають на дім.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <Button
            label="Тварини для усиновлення"
            icon="pi pi-heart"
            @click="goToPets"
          />
          <Button
            label="Подати заявку"
            icon="pi pi-file-edit"
            severity="secondary"
            outlined
            @click="goToAdoption"
          />
        </div>
      </div>
    </div>

    <div class="mb-7 rounded-2xl border border-cream-300/90 bg-cream-50 p-5 shadow-xs dark:border-espresso-700 dark:bg-espresso-900">
      <div class="grid gap-4 md:grid-cols-3">
        <div>
          <label
            class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400"
            for="breed-search"
          >
            Пошук за назвою
          </label>
          <IconField>
            <InputIcon class="pi pi-search" />
            <InputText
              id="breed-search"
              v-model="searchInput"
              class="w-full"
              placeholder="Наприклад, Golden Retriever"
            />
          </IconField>
        </div>

        <div>
          <label
            class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400"
            for="breed-group"
          >
            Група порід
          </label>
          <Select
            id="breed-group"
            v-model="selectedGroup"
            class="w-full"
            :options="groupOptions"
            option-label="label"
            option-value="value"
            :loading="groupsLoading"
          />
          <div
            v-if="groupsError"
            class="mt-1.5 flex items-center justify-between gap-2"
            role="alert"
          >
            <small class="text-xs text-amber-600 dark:text-amber-400">
              Не вдалося завантажити групи.
            </small>
            <Button
              type="button"
              label="Повторити"
              icon="pi pi-refresh"
              severity="secondary"
              text
              size="small"
              @click="loadGroups"
            />
          </div>
        </div>

        <div>
          <label
            class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400"
            for="breed-sort"
          >
            Сортування
          </label>
          <Select
            id="breed-sort"
            v-model="selectedSort"
            class="w-full"
            :options="sortOptions"
            option-label="label"
            option-value="value"
          />
        </div>
      </div>

      <div class="mt-4 flex items-center justify-between gap-4 border-t border-cream-200 pt-3 dark:border-espresso-800">
        <p class="text-sm text-stone-600 dark:text-stone-400">
          Знайдено порід:
          <strong class="font-semibold text-stone-900 dark:text-stone-100">{{ filteredBreeds.length }}</strong>
        </p>
        <Button
          v-if="hasActiveFilters"
          label="Скинути фільтри"
          icon="pi pi-filter-slash"
          severity="secondary"
          text
          size="small"
          @click="resetFilters"
        />
      </div>
    </div>

    <AsyncStateWrapper
      :loading="loading"
      :error="error"
      :is-empty="isEmpty"
      empty-title="Породи не знайдені"
      empty-description="Спробуйте змінити пошуковий запит або скинути активні фільтри."
      @retry="retry"
    >
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <BreedCard
          v-for="breed in visibleBreeds"
          :key="breed.id"
          :breed="breed"
          @select="openBreedDetails"
        >
          <template #actions="{ breed: currentBreed }">
            <ToggleFavoriteButton :breed="currentBreed" />
          </template>
        </BreedCard>
      </div>

      <Paginator
        v-if="pagination && pagination.totalPages > 1"
        class="mt-8"
        :first="(normalizedPage - 1) * PAGE_SIZE"
        :rows="PAGE_SIZE"
        :total-records="pagination.totalRecords"
        @page="handlePageChange"
      />
    </AsyncStateWrapper>
  </section>
</template>
