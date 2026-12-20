<script setup lang="ts">
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { nextTick, watch } from 'vue'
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

const { errors, values, defineField, handleSubmit, isSubmitting, resetForm } = useForm<AdoptionFormValues>({
    validationSchema: toTypedSchema(schema),
    initialValues: getInitialValues(),
})

const [petId, petIdAttrs] = defineField('petId')
const [applicantName, applicantNameAttrs] = defineField('applicantName')
const [email, emailAttrs] = defineField('email')
const [phone, phoneAttrs] = defineField('phone')
const [message, messageAttrs] = defineField('message')

watch(values, () => {
    adoptionFormDirty.value = true
}, { deep: true })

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
    await Promise.resolve()
})
</script>

<template>
  <form
    class="space-y-4 rounded-xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
    @submit.prevent="submit"
  >
    <div>
      <label
        class="mb-1 block text-sm font-medium"
        for="application-pet"
      >
        Тварина
      </label>
      <select
        id="application-pet"
        v-model="petId"
        v-bind="petIdAttrs"
        class="w-full rounded-md border border-stone-300 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-950"
      >
        <option
          value=""
          disabled
        >
          Оберіть тварину
        </option>
        <option
          v-for="pet in availablePets"
          :key="pet.id"
          :value="pet.id"
        >
          {{ pet.name }} — {{ pet.breedName }}
        </option>
      </select>
      <small
        v-if="errors.petId"
        class="text-red-500"
      >{{ errors.petId }}</small>
    </div>

    <div>
      <label
        class="mb-1 block text-sm font-medium"
        for="application-name"
      >
        Ім’я та прізвище
      </label>
      <InputText
        id="application-name"
        v-model="applicantName"
        v-bind="applicantNameAttrs"
        class="w-full"
      />
      <small
        v-if="errors.applicantName"
        class="text-red-500"
      >{{ errors.applicantName }}</small>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label
          class="mb-1 block text-sm font-medium"
          for="application-email"
        >
          Email
        </label>
        <InputText
          id="application-email"
          v-model="email"
          v-bind="emailAttrs"
          type="email"
          class="w-full"
        />
        <small
          v-if="errors.email"
          class="text-red-500"
        >{{ errors.email }}</small>
      </div>

      <div>
        <label
          class="mb-1 block text-sm font-medium"
          for="application-phone"
        >
          Телефон
        </label>
        <InputText
          id="application-phone"
          v-model="phone"
          v-bind="phoneAttrs"
          type="tel"
          class="w-full"
        />
        <small
          v-if="errors.phone"
          class="text-red-500"
        >{{ errors.phone }}</small>
      </div>
    </div>

    <div>
      <label
        class="mb-1 block text-sm font-medium"
        for="application-message"
      >
        Повідомлення
      </label>
      <textarea
        id="application-message"
        v-model="message"
        v-bind="messageAttrs"
        rows="4"
        class="w-full rounded-md border border-stone-300 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-950"
      />
      <small
        v-if="errors.message"
        class="text-red-500"
      >{{ errors.message }}</small>
    </div>

    <Button
      type="submit"
      label="Подати заявку"
      icon="pi pi-send"
      :loading="isSubmitting"
      :disabled="isSubmitting"
    />
  </form>
</template>
