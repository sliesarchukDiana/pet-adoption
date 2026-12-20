<script setup lang="ts">
import Toast from 'primevue/toast'
import { storeToRefs } from 'pinia'
import { watch } from 'vue'
import {
  useApplicationStore,
  type ApplicationStatus,
} from '@/entities/application'
import { usePetStore, type PetStatus } from '@/entities/pet'
import { useFavoritesStore } from '@/features/toggle-favorite'
import { AppHeader } from '@/widgets/header'

const PET_STATUS_BY_APPLICATION_STATUS: Record<ApplicationStatus, PetStatus> = {
  pending: 'reserved',
  approved: 'adopted',
  rejected: 'available',
  cancelled: 'available',
}

const favoritesStore = useFavoritesStore()
const { count } = storeToRefs(favoritesStore)

const applicationStore = useApplicationStore()
const petStore = usePetStore()

const previousStatuses = new Map<string, ApplicationStatus>(
  applicationStore.applications.map((application) => [application.id, application.status]),
)

watch(
  () => applicationStore.applications,
  (applications) => {
    applications.forEach((application) => {
      const previousStatus = previousStatuses.get(application.id)
      if (previousStatus !== application.status) {
        const targetStatus = PET_STATUS_BY_APPLICATION_STATUS[application.status]
        const currentPet = petStore.getPetById(application.petId)
        if (currentPet && currentPet.status !== targetStatus) {
          petStore.updateStatus(application.petId, targetStatus)
        }
      }
    })

    previousStatuses.clear()
    applications.forEach((application) => {
      previousStatuses.set(application.id, application.status)
    })
  },
  { deep: true },
)
</script>

<template>
  <Toast />
  <div class="relative flex min-h-screen flex-col bg-cream-100 text-stone-900 dark:bg-espresso-950 dark:text-stone-100">
    <div
      aria-hidden="true"
      class="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-brand-100/60 via-cream-100/20 to-transparent dark:from-brand-950/35 dark:via-espresso-950/10"
    />

    <AppHeader :favorites-count="count" />

    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <RouterView v-slot="{ Component }">
        <Transition
          name="page"
          mode="out-in"
        >
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <footer class="mt-8 border-t border-cream-300 bg-cream-50/85 py-6 text-sm text-stone-600 dark:border-espresso-700 dark:bg-espresso-900/70 dark:text-stone-400">
      <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div class="flex items-center gap-2.5 font-semibold text-stone-800 dark:text-stone-200">
          <img
            src="/favicon.svg"
            alt="icon"
            aria-hidden="true"
            class="h-7 w-7 rounded-lg"
          >
          <span class="font-display">Pet Adoption</span>
        </div>
        <p class="text-center sm:text-right">
          Дані порід надано
          <a
            href="https://dogapi.dog/docs/api-v2"
            target="_blank"
            rel="noopener noreferrer"
            class="font-semibold text-brand-700 underline-offset-2 hover:underline dark:text-brand-400"
          >
            Dog API v2
          </a>
          · 2026
        </p>
      </div>
    </footer>
  </div>
</template>