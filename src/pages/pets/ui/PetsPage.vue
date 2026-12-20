<script setup lang="ts">
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import SelectButton from 'primevue/selectbutton'
import { useToast } from 'primevue/usetoast'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApplicationStore } from '@/entities/application'
import {
  PetCard,
  usePetStore,
  type CreatePetPayload,
  type Pet,
  type PetStatus,
} from '@/entities/pet'
import { PetForm } from '@/features/pet-form'
import { EmptyState, PageHeader } from '@/shared/ui'

type StatusFilter = 'all' | PetStatus

const STATUS_FILTER_OPTIONS: { label: string; value: StatusFilter }[] = [
  { label: 'Усі', value: 'all' },
  { label: 'Доступні', value: 'available' },
  { label: 'Заброньовані', value: 'reserved' },
  { label: 'Усиновлені', value: 'adopted' },
]

const petStore = usePetStore()
const applicationStore = useApplicationStore()
const toast = useToast()
const route = useRoute()
const router = useRouter()

function getStatusFilter(value: unknown): StatusFilter {
  const status = String(value ?? 'all')
  return STATUS_FILTER_OPTIONS.some((option) => option.value === status)
    ? status as StatusFilter
    : 'all'
}

const statusFilter = ref<StatusFilter>(getStatusFilter(route.query.status))
const isFormDialogOpen = ref(false)
const editingPet = ref<Pet | null>(null)
const petToDelete = ref<Pet | null>(null)
const isSaving = ref(false)

const filteredPets = computed(() => {
  if (statusFilter.value === 'all') {
    return petStore.pets
  }

  return petStore.pets.filter((pet) => pet.status === statusFilter.value)
})

const isDeleteDialogOpen = computed({
  get: () => petToDelete.value !== null,
  set: (value: boolean) => {
    if (!value) {
      petToDelete.value = null
    }
  },
})

watch(statusFilter, (value) => {
  const query = { ...route.query }

  if (value === 'all') {
    delete query.status
  } else {
    query.status = value
  }

  void router.push({ query })
})

watch(() => route.query.status, (value) => {
  const nextStatus = getStatusFilter(value)
  if (nextStatus !== statusFilter.value) {
    statusFilter.value = nextStatus
  }
})

function openCreateDialog(): void {
  editingPet.value = null
  isFormDialogOpen.value = true
}

function openEditDialog(pet: Pet): void {
  editingPet.value = pet
  isFormDialogOpen.value = true
}

function closeFormDialog(): void {
  isFormDialogOpen.value = false
  editingPet.value = null
}

async function handleFormSubmit(payload: CreatePetPayload): Promise<void> {
  isSaving.value = true

  try {
    await new Promise((resolve) => globalThis.setTimeout(resolve, 250))

    if (editingPet.value) {
      petStore.updatePet(editingPet.value.id, payload)
      toast.add({
        severity: 'success',
        summary: 'Оголошення оновлено',
        detail: `Дані для «${payload.name}» збережено.`,
        life: 3000,
      })
    } else {
      petStore.addPet(payload)
      toast.add({
        severity: 'success',
        summary: 'Тварину додано',
        detail: `Оголошення для «${payload.name}» створено.`,
        life: 3000,
      })
    }

    closeFormDialog()
  } finally {
    isSaving.value = false
  }
}

function requestDelete(pet: Pet): void {
  petToDelete.value = pet
}

function confirmDelete(): void {
  if (!petToDelete.value) {
    return
  }

  const deletedPet = petToDelete.value
  const deletedName = deletedPet.name
  const activeApplications = applicationStore.activeApplications.filter(
    (application) => application.petId === deletedPet.id,
  )

  activeApplications.forEach((application) => {
    applicationStore.cancelApplication(application.id)
  })

  petStore.removePet(deletedPet.id)
  petToDelete.value = null

  toast.add({
    severity: 'info',
    summary: 'Оголошення видалено',
    detail: activeApplications.length > 0
      ? `«${deletedName}» видалено, активну заявку скасовано.`
      : `«${deletedName}» видалено зі списку.`,
    life: 3000,
  })
}

function openAdoptionApplication(pet: Pet): void {
  void router.push({
    name: 'adoption',
    query: { petId: pet.id },
  })
}
</script>

<template>
  <section>
    <PageHeader
      title="Тварини для усиновлення"
      subtitle="Керуйте власними оголошеннями про тварин"
    >
      <template #actions>
        <Button
          label="Додати тварину"
          icon="pi pi-plus"
          size="small"
          @click="openCreateDialog"
        />
      </template>
    </PageHeader>

    <div class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-300/90 bg-cream-50 p-3.5 shadow-xs dark:border-espresso-700 dark:bg-espresso-900">
      <SelectButton
        v-model="statusFilter"
        :options="STATUS_FILTER_OPTIONS"
        option-label="label"
        option-value="value"
        :allow-empty="false"
      />
      <span class="px-2 text-sm text-stone-600 dark:text-stone-400">
        Знайдено:
        <strong class="font-semibold text-stone-900 dark:text-stone-100">{{ filteredPets.length }}</strong>
      </span>
    </div>

    <EmptyState
      v-if="filteredPets.length === 0"
      title="Оголошень немає"
      description="Спробуйте змінити фільтр або додайте нову тварину для усиновлення."
    />

    <div
      v-else
      class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      <PetCard
        v-for="pet in filteredPets"
        :key="pet.id"
        :pet="pet"
      >
        <template #actions="{ pet: item }">
          <Button
            v-if="item.status === 'available'"
            label="Подати заявку"
            icon="pi pi-send"
            size="small"
            @click="openAdoptionApplication(item)"
          />
          <Button
            label="Редагувати"
            icon="pi pi-pencil"
            severity="secondary"
            size="small"
            text
            @click="openEditDialog(item)"
          />
          <Button
            label="Видалити"
            icon="pi pi-trash"
            severity="danger"
            size="small"
            text
            @click="requestDelete(item)"
          />
        </template>
      </PetCard>
    </div>

    <Dialog
      v-model:visible="isFormDialogOpen"
      :header="editingPet ? `Редагування: ${editingPet.name}` : 'Нове оголошення'"
      modal
      class="w-full max-w-xl"
      @hide="editingPet = null"
    >
      <PetForm
        :pet="editingPet"
        :pending="isSaving"
        @submit="handleFormSubmit"
        @cancel="closeFormDialog"
      />
    </Dialog>

    <Dialog
      v-model:visible="isDeleteDialogOpen"
      header="Підтвердження видалення"
      modal
      class="w-full max-w-md"
    >
      <p class="text-sm text-stone-600 dark:text-stone-300">
        Ви впевнені, що хочете видалити оголошення для
        <strong class="font-semibold text-stone-900 dark:text-stone-100">
          {{ petToDelete?.name }}
        </strong>?
      </p>

      <template #footer>
        <div class="flex justify-end gap-2">
          <Button
            label="Скасувати"
            severity="secondary"
            outlined
            @click="petToDelete = null"
          />
          <Button
            label="Видалити"
            icon="pi pi-trash"
            severity="danger"
            @click="confirmDelete"
          />
        </div>
      </template>
    </Dialog>
  </section>
</template>
