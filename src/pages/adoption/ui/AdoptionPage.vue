<script setup lang="ts">
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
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
const route = useRoute()
const petStore = usePetStore()
const applicationStore = useApplicationStore()
const { availablePets } = storeToRefs(petStore)
const { applications } = storeToRefs(applicationStore)

const hasApplications = computed(() => applications.value.length > 0)
const initialPetId = computed(() => String(route.query.petId ?? ''))
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function createApplication(payload: CreateApplicationPayload): void {
  const application = applicationStore.addApplication(payload)
  if (!application) {
    toast.add({
      severity: 'warn',
      summary: 'Заявку вже подано',
      detail: 'Для цієї тварини вже є активна заявка.',
      life: 4000,
    })
    return
  }

  toast.add({
    severity: 'success',
    summary: 'Заявку подано',
    detail: `Заявка на ${payload.petName} успішно збережена.`,
    life: 3000,
  })
}

function formatCreatedAt(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date)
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
      subtitle="Заповніть форму та відстежуйте статус розгляду ваших заявок"
    />

    <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div class="lg:sticky lg:top-24 lg:col-span-5">
        <EmptyState
          v-if="availablePets.length === 0"
          icon="pi pi-heart"
          title="Немає доступних тварин"
          description="Спочатку додайте тварину зі статусом «Доступний» на сторінці «Тварини»."
        />

        <AdoptionApplicationForm
          v-else
          :available-pets="availablePets"
          :initial-pet-id="initialPetId"
          @submit="createApplication"
        />
      </div>

      <div class="space-y-4 lg:col-span-7">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Мої заявки
          </h2>
          <span
            v-if="hasApplications"
            class="rounded-full bg-cream-200 px-3 py-0.5 text-xs font-semibold text-stone-700 dark:bg-espresso-800 dark:text-stone-300"
          >
            Усього: {{ applications.length }}
          </span>
        </div>

        <EmptyState
          v-if="!hasApplications"
          icon="pi pi-file-edit"
          title="Заявок поки немає"
          description="Подайте першу заявку зліва — вона одразу з’явиться у цьому списку."
        />

        <article
          v-for="application in applications"
          :key="application.id"
          class="rounded-2xl border border-cream-300/90 bg-cream-50 p-5 shadow-xs dark:border-espresso-700 dark:bg-espresso-900"
        >
          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2.5">
                <h3 class="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                  {{ application.petName }}
                </h3>
                <Tag
                  :severity="STATUS_META[application.status].severity"
                  :value="STATUS_META[application.status].label"
                />
              </div>

              <p class="mt-2 break-words text-xs font-medium text-stone-600 dark:text-stone-400">
                {{ application.applicantName }} · {{ application.email }} · {{ application.phone }}
              </p>

              <p class="mt-3 rounded-xl bg-cream-100/80 p-3 text-sm leading-relaxed text-stone-700 dark:bg-espresso-800/60 dark:text-stone-300">
                {{ application.message }}
              </p>

              <time
                class="mt-3 inline-flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400"
                :datetime="application.createdAt"
              >
                <i
                  class="pi pi-clock text-[11px]"
                  aria-hidden="true"
                />
                Подано: {{ formatCreatedAt(application.createdAt) }}
              </time>
            </div>

            <Button
              v-if="application.status === 'pending'"
              label="Скасувати"
              severity="secondary"
              outlined
              size="small"
              class="shrink-0"
              @click="cancelApplication(application.id)"
            />
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
