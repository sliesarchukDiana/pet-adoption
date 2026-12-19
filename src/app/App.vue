<script setup lang="ts">
import Toast from 'primevue/toast'
import { AppHeader } from '@/widgets/header'
</script>

<template>
  <Toast />
  <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <AppHeader />
    <main class="mx-auto max-w-7xl px-4 py-6">
      <RouterView />
    </main>
  </div>
</template>