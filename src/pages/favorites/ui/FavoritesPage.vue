<script setup lang="ts">
import Button from 'primevue/button'
import { useToast } from 'primevue/usetoast'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { BreedCard } from '@/entities/breed'
import { ToggleFavoriteButton, useFavoritesStore } from '@/features/toggle-favorite'
import { EmptyState, PageHeader } from '@/shared/ui'

const router = useRouter()
const toast = useToast()
const favoritesStore = useFavoritesStore()
const { items, count } = storeToRefs(favoritesStore)

function openBreedDetails(id: string): void {
  void router.push({ name: 'breed-details', params: { id } })
}

function goToCatalog(): void {
  void router.push({ name: 'catalog' })
}

function handleClearAll(): void {
  favoritesStore.clearFavorites()
  toast.add({
    severity: 'info',
    summary: 'Обране очищено',
    detail: 'Усі породи видалено зі списку обраного.',
    life: 2500,
  })
}
</script>

<template>
  <section>
    <PageHeader
      title="Обрані породи"
      :subtitle="count > 0 ? `Збережено порід: ${count}` : 'Ваш список обраних порід'"
    >
      <template
        v-if="count > 0"
        #actions
      >
        <Button
          label="Очистити все"
          icon="pi pi-trash"
          severity="danger"
          outlined
          size="small"
          @click="handleClearAll"
        />
      </template>
    </PageHeader>

    <EmptyState
      v-if="count === 0"
      icon="pi pi-heart"
      title="Список обраного порожній"
      description="Додавайте вподобані породи з каталогу, щоб швидко повертатися до них."
    >
      <template #actions>
        <Button
          label="Перейти до каталогу"
          icon="pi pi-book"
          @click="goToCatalog"
        />
      </template>
    </EmptyState>

    <div
      v-else
      class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <BreedCard
        v-for="breed in items"
        :key="breed.id"
        :breed="breed"
        @select="openBreedDetails"
      >
        <template #actions="{ breed: currentBreed }">
          <ToggleFavoriteButton :breed="currentBreed" />
        </template>
      </BreedCard>
    </div>
  </section>
</template>