<script setup lang="ts">
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { computed, onUnmounted, watch } from 'vue'
import { z } from 'zod'
import type { Pet } from '@/entities/pet'
import type { CreateApplicationPayload } from '@/entities/application'
import { adoptionFormDirty } from '../model/formState'

interface Props {
    availablePets: Pet[]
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

const { errors, defineField, handleSubmit, isSubmitting, meta, resetForm } = useForm<AdoptionFormValues>({
    validationSchema: toTypedSchema(schema),
    initialValues: {
        petId: props.availablePets[0]?.id ?? '',
        applicantName: '',
        email: '',
        phone: '',
        message: '',
    },
})

const [petId, petIdAttrs] = defineField('petId')
const [applicantName, applicantNameAttrs] = defineField('applicantName')
const [email, emailAttrs] = defineField('email')
const [phone, phoneAttrs] = defineField('phone')
const [message, messageAttrs] = defineField('message')

const petOptions = computed(() => props.availablePets.map((pet) => ({
    label: `${pet.name} — ${pet.breedName}`,
    value: pet.id,
})))

watch(() => meta.value.dirty, (isDirty) => {
    adoptionFormDirty.value = isDirty
}, { immediate: true })

onUnmounted(() => {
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
    resetForm()
    await Promise.resolve()
})
</script>

<template>
  <form
    class="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    @submit.prevent="submit"
  >
    <div>
      <label
        class="mb-1 block text-sm font-medium"
        for="application-pet"
      >
        Тварина
      </label>
      <Select
        id="application-pet"
        v-model="petId"
        v-bind="petIdAttrs"
        :options="petOptions"
        option-label="label"
        option-value="value"
        placeholder="Оберіть тварину"
        class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
      />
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
      <Textarea
        id="application-message"
        v-model="message"
        v-bind="messageAttrs"
        rows="4"
        class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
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
