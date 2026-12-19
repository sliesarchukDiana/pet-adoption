<script setup lang="ts">
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import {
  useApplicationStore,
  type ApplicationStatus,
  type CreateApplicationPayload,
} from '@/entities/application'
import { usePetStore } from '@/entities/pet'
import { AdoptionApplicationForm } from '@/features/adoption-form'
import { EmptyState, PageHeader } from '@/shared/ui'

const STATUS_META: Record<
    ApplicationStatus,
    { label: string; severity: 'warn' | 'success' | 'danger' | 'secondary' }
> = {
  pending: { label: 'Очікує розгляду', severity: 'warn' },
  approved: { label: 'Підтверджено', severity: 'success' },
  rejected: { label: 'Відмовлено', severity: 'danger' },
  cancelled: { label: 'Скасована', severity: 'secondary' },
}

const toast = useToast()
const petStore = usePetStore()
const applicationStore = useApplicationStore()
const { availablePets } = storeToRefs(petStore)
const { applications } = storeToRefs(applicationStore)

const hasApplications = computed(() => applications.value.length > 0)

function createApplication(payload: CreateApplicationPayload): void {
  applicationStore.addApplication(payload)
  toast.add({
    severity: 'success',
    summary: 'Заявку подано',
    detail: `Заявка на ${payload.petName} успішно збережена.`,
    life: 3000,
  })
}

function cancelApplication(id: string): void {
  if (applicationStore.cancelApplication(id)) {
    toast.add({
      severity: 'info',
      summary: 'Заявку скасовано',
      detail: 'Статус заявки змінено на «Скасована».',
      life: 3000,
    })
  }
}
</script>

<template>
  <section>
    <PageHeader
      title="Заявки на усиновлення"
      subtitle="Заповніть форму, щоб подати заявку на усиновлення тварини"
    />

    <EmptyState
      v-if="availablePets.length === 0"
      title="Немає доступних тварин"
      description="Спочатку додайте тварину зі статусом «Доступна»."
    />

    <AdoptionApplicationForm
      v-else
      :available-pets="availablePets"
      @submit="createApplication"
    />

    <div
      v-if="hasApplications"
      class="mt-8 space-y-4"
    >
      <h2 class="text-xl font-semibold">
        Мої заявки
      </h2>

      <article
        v-for="application in applications"
        :key="application.id"
        class="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-semibold">
                {{ application.petName }}
              </h3>
              <Tag
                :severity="STATUS_META[application.status].severity"
                :value="STATUS_META[application.status].label"
              />
            </div>
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {{ application.applicantName }} · {{ application.email }}
            </p>
          </div>

          <Button
            v-if="application.status === 'pending'"
            label="Скасувати"
            severity="secondary"
            outlined
            @click="cancelApplication(application.id)"
          />
        </div>
      </article>
    </div>
  </section>
</template>