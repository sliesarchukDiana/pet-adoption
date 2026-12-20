<script setup lang="ts">
import Toast from 'primevue/toast'
import { storeToRefs } from 'pinia'
import { useFavoritesStore } from '@/features/toggle-favorite'
import { AppHeader } from '@/widgets/header'

const favoritesStore = useFavoritesStore()
const { count } = storeToRefs(favoritesStore)
</script>

<template>
  <Toast />
  <div class="flex min-h-screen flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
    <AppHeader :favorites-count="count" />

    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
      <RouterView v-slot="{ Component }">
        <Transition
          name="page"
          mode="out-in"
        >
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <footer class="border-t border-stone-200 bg-white/70 py-5 text-sm text-stone-500 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-400">
      <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
        <div class="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-300">
          <i
            class="pi pi-paw text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>Pet Adoption</span>
        </div>
        <p>
          Дані порід надано
          <a
            href="https://dogapi.dog/docs/api-v2"
            target="_blank"
            rel="noopener noreferrer"
            class="font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
          >
            Dog API v2
          </a>
          · 2026
        </p>
      </div>
    </footer>
  </div>
</template>