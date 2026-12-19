<script setup lang="ts">
import Button from 'primevue/button'
import { useToast } from 'primevue/usetoast'
import { computed } from 'vue'
import type { Breed } from '@/entities/breed'
import { useFavoritesStore } from '../model/useFavoritesStore'

interface Props {
  breed: Breed
  showLabel?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showLabel: false,
})

const favoritesStore = useFavoritesStore()
const toast = useToast()
const active = computed(() => favoritesStore.isFavorite(props.breed.id))
const ariaLabel = computed(() =>
    active.value
        ? `Видалити ${props.breed.name} з обраного`
        : `Додати ${props.breed.name} в обране`,
)

const buttonLabel = computed(() => {
  if (!props.showLabel) {
    return undefined
  }
  return active.value ? 'В обраному' : 'В обране'
})

function handleToggle(): void {
  const added = favoritesStore.toggleFavorite(props.breed)

  toast.add({
    severity: added ? 'success' : 'info',
    summary: added ? 'Додано в обране' : 'Видалено з обраного',
    detail: props.breed.name,
    life: 2500,
  })
}
</script>

<template>
  <Button
    :icon="active ? 'pi pi-heart-fill' : 'pi pi-heart'"
    :label="buttonLabel"
    :severity="active ? 'danger' : 'secondary'"
    :text="!showLabel"
    :outlined="showLabel && !active"
    :rounded="!showLabel"
    :aria-label="ariaLabel"
    :aria-pressed="active"
    :title="ariaLabel"
    size="small"
    @click.stop="handleToggle"
  />
</template>