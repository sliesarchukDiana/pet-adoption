<script setup lang="ts">
import Button from 'primevue/button'
import { useRouter } from 'vue-router'
import { EmptyState } from '@/shared/ui'

const router = useRouter()

function goToCatalog(): void {
  void router.push({ name: 'catalog' })
}
</script>

<template>
  <section class="py-8">
    <EmptyState
      icon="pi pi-compass"
      title="404 — Сторінку не знайдено"
      description="Схоже, сторінка, яку ви шукаєте, не існує або була переміщена."
    >
      <template #actions>
        <Button
          label="Повернутися до каталогу"
          icon="pi pi-arrow-left"
          @click="goToCatalog"
        />
      </template>
    </EmptyState>
  </section>
</template>