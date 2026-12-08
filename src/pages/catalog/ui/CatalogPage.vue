<script setup lang="ts">
import Paginator from 'primevue/paginator'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { breedRepository, BreedCard, type PaginatedBreeds } from '@/entities/breed'
import { AsyncStateWrapper, PageHeader } from '@/shared/ui'
import { useAsyncState } from '@/shared/lib'

const PAGE_SIZE = 12

const route = useRoute()
const router = useRouter()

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
} = useAsyncState<PaginatedBreeds, [number]>((page) =>
  breedRepository.getBreeds(page, PAGE_SIZE),
)

watch(currentPage, (page) => {
  void execute(page)
}, { immediate: true })

const breeds = computed(() => data.value?.items ?? [])
const pagination = computed(() => data.value?.pagination)
const isEmpty = computed(() => !loading.value && !error.value && breeds.value.length === 0)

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
</script>

<template>
  <section>
    <PageHeader
      title="Каталог порід"
      subtitle="Перегляньте доступні породи собак"
    />

    <AsyncStateWrapper
      :loading="loading"
      :error="error"
      :is-empty="isEmpty"
      empty-title="Породи не знайдені"
      empty-description="У каталозі поки немає доступних порід."
      @retry="retry"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <BreedCard
          v-for="breed in breeds"
          :key="breed.id"
          :breed="breed"
          @select="openBreedDetails"
        />
      </div>

      <Paginator
        v-if="pagination && pagination.totalPages > 1"
        class="mt-6"
        :first="(currentPage - 1) * PAGE_SIZE"
        :rows="PAGE_SIZE"
        :total-records="pagination.totalRecords"
        @page="handlePageChange"
      />
    </AsyncStateWrapper>
  </section>
</template>
