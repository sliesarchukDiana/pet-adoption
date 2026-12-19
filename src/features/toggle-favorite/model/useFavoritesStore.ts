import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Breed } from '@/entities/breed'

export const useFavoritesStore = defineStore(
    'favorites',
    () => {
        const items = ref<Breed[]>([])
        const count = computed(() => items.value.length)
        function isFavorite(breedId: string): boolean {
            return items.value.some((breed) => breed.id === breedId)
        }

        function toggleFavorite(breed: Breed): boolean {
            if (isFavorite(breed.id)) {
                items.value = items.value.filter((item) => item.id !== breed.id)
                return false
            }

            items.value = [breed, ...items.value]
            return true
        }

        function removeFavorite(breedId: string): void {
            items.value = items.value.filter((item) => item.id !== breedId)
        }

        function clearFavorites(): void {
            items.value = []
        }

        return {items, count, isFavorite, toggleFavorite, removeFavorite, clearFavorites,}
    },
    {
        persist: true,
    },
)