<script setup lang="ts">
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { computed, nextTick, onBeforeUnmount, watch } from 'vue'
import { z } from 'zod'
import type { Pet } from '@/entities/pet'
import type { CreateApplicationPayload } from '@/entities/application'
import { adoptionFormDirty } from '../model/formState'

interface Props {
  availablePets: Pet[]
  initialPetId?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  submit: [payload: CreateApplicationPayload]
}>()

interface AdoptionFormValues {
  petId: string
  applicantName: string
  email: string
  phone: string
  message: string
}

const schema = z.object({
  petId: z.string().min(1, 'Оберіть тварину'),
  applicantName: z.string().trim().min(2, 'Вкажіть ім’я та прізвище'),
  email: z.string().trim().email('Вкажіть коректний email'),
  phone: z.string().trim().min(10, 'Вкажіть коректний номер телефону'),
  message: z.string().trim().min(10, 'Опишіть умови майбутнього утримання'),
})

const petOptions = computed(() =>
    props.availablePets.map((pet) => ({
      label: `${pet.name} — ${pet.breedName}`,
      value: pet.id,
    })),
)

function getInitialPetId(): string {
  const requestedPet = props.availablePets.find((pet) => pet.id === props.initialPetId)
  return requestedPet?.id ?? props.availablePets[0]?.id ?? ''
}

function getInitialValues(): AdoptionFormValues {
  return {
    petId: getInitialPetId(),
    applicantName: '',
    email: '',
    phone: '',
    message: '',
  }
}

const { errors, meta, defineField, handleSubmit, isSubmitting, resetForm } = useForm<AdoptionFormValues>({
  validationSchema: toTypedSchema(schema),
  initialValues: getInitialValues(),
})

const [petId] = defineField('petId')
const [applicantName] = defineField('applicantName')
const [email] = defineField('email')
const [phone] = defineField('phone')
const [message] = defineField('message')

watch(() => meta.value.dirty, (dirty) => {
  adoptionFormDirty.value = dirty
})

onBeforeUnmount(() => {
  adoptionFormDirty.value = false
})

const submit = handleSubmit(async (formValues) => {
  const pet = props.availablePets.find((item) => item.id === formValues.petId)
  if (!pet) {
    return
  }

  emit('submit', {
    ...formValues,
    petName: pet.name,
  })
  adoptionFormDirty.value = false
  await nextTick()
  resetForm({ values: getInitialValues() })
})
</script>

<template>
  <form
    class="space-y-4 rounded-2xl border border-cream-300/90 bg-cream-50 p-6 shadow-xs dark:border-espresso-700 dark:bg-espresso-900"
    novalidate
    @submit.prevent="submit"
  >
    <div class="mb-2 border-b border-cream-200 pb-3 dark:border-espresso-800">
      <h2 class="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
        Нова заявка
      </h2>
      <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
        Заповніть контактні дані — ми розглянемо заявку протягом кількох секунд.
      </p>
    </div>

    <div class="flex flex-col gap-1.5">
      <label
        class="text-sm font-medium text-stone-700 dark:text-stone-200"
        for="application-pet"
      >
        Тварина
      </label>
      <Select
        id="application-pet"
        v-model="petId"
        :options="petOptions"
        option-label="label"
        option-value="value"
        placeholder="Оберіть тварину"
        :invalid="Boolean(errors.petId)"
        class="w-full"
      />
      <small
        v-if="errors.petId"
        class="text-xs text-red-500"
      >{{ errors.petId }}</small>
    </div>

    <div class="flex flex-col gap-1.5">
      <label
        class="text-sm font-medium text-stone-700 dark:text-stone-200"
        for="application-name"
      >
        Ім’я та прізвище
      </label>
      <InputText
        id="application-name"
        v-model="applicantName"
        placeholder="Наприклад, Олена Коваленко"
        :invalid="Boolean(errors.applicantName)"
        class="w-full"
      />
      <small
        v-if="errors.applicantName"
        class="text-xs text-red-500"
      >{{ errors.applicantName }}</small>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div class="flex flex-col gap-1.5">
        <label
          class="text-sm font-medium text-stone-700 dark:text-stone-200"
          for="application-email"
        >
          Email
        </label>
        <InputText
          id="application-email"
          v-model="email"
          type="email"
          placeholder="olena@example.com"
          :invalid="Boolean(errors.email)"
          class="w-full"
        />
        <small
          v-if="errors.email"
          class="text-xs text-red-500"
        >{{ errors.email }}</small>
      </div>

      <div class="flex flex-col gap-1.5">
        <label
          class="text-sm font-medium text-stone-700 dark:text-stone-200"
          for="application-phone"
        >
          Телефон
        </label>
        <InputText
          id="application-phone"
          v-model="phone"
          type="tel"
          placeholder="+380 67 123 45 67"
          :invalid="Boolean(errors.phone)"
          class="w-full"
        />
        <small
          v-if="errors.phone"
          class="text-xs text-red-500"
        >{{ errors.phone }}</small>
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label
        class="text-sm font-medium text-stone-700 dark:text-stone-200"
        for="application-message"
      >
        Повідомлення
      </label>
      <Textarea
        id="application-message"
        v-model="message"
        rows="4"
        placeholder="Розкажіть про досвід догляду за тваринами та умови проживання"
        :invalid="Boolean(errors.message)"
        class="w-full"
      />
      <small
        v-if="errors.message"
        class="text-xs text-red-500"
      >{{ errors.message }}</small>
    </div>

    <Button
      type="submit"
      label="Подати заявку"
      icon="pi pi-send"
      class="w-full sm:w-auto"
      :loading="isSubmitting"
      :disabled="isSubmitting"
    />
  </form>
</template>
