<script setup lang="ts">
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import { useForm } from 'vee-validate'
import { computed, onMounted, watch } from 'vue'
import { breedRepository, type Breed } from '@/entities/breed'
import type { CreatePetPayload, Pet, PetGender, PetStatus } from '@/entities/pet'
import { useAsyncState } from '@/shared/lib'
import { petFormSchema, type PetFormValues } from '../model/schema'

interface Props {
  pet?: Pet | null
  pending?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  pet: null,
  pending: false,
})

const emit = defineEmits<{
  submit: [payload: CreatePetPayload]
  cancel: []
}>()

const GENDER_OPTIONS: { label: string; value: PetGender }[] = [
  { label: 'Хлопчик', value: 'male' },
  { label: 'Дівчинка', value: 'female' },
]

const STATUS_OPTIONS: { label: string; value: PetStatus }[] = [
  { label: 'Доступний', value: 'available' },
  { label: 'Заброньований', value: 'reserved' },
  { label: 'Усиновлений', value: 'adopted' },
]

const {
  data: breedsData,
  loading: breedsLoading,
  error: breedsError,
  execute: loadBreeds,
  retry: retryBreeds,
} = useAsyncState<Breed[]>(() => breedRepository.getAllBreeds())

onMounted(() => {
  void loadBreeds()
})

const breedOptions = computed(() => {
  const options = (breedsData.value ?? []).map((breed) => ({
    label: breed.name,
    value: breed.id,
  }))

  if (
    props.pet &&
    props.pet.breedId &&
    !options.some((option) => option.value === props.pet?.breedId)
  ) {
    options.unshift({
      label: props.pet.breedName,
      value: props.pet.breedId,
    })
  }

  return options
})

function getInitialValues(pet: Pet | null): PetFormValues {
  if (!pet) {
    return {
      name: '',
      breedId: '',
      ageMonths: 12,
      gender: 'male',
      status: 'available',
      description: '',
    }
  }

  return {
    name: pet.name,
    breedId: pet.breedId,
    ageMonths: pet.ageMonths,
    gender: pet.gender,
    status: pet.status,
    description: pet.description,
  }
}

const {
  errors,
  isSubmitting,
  defineField,
  handleSubmit,
  resetForm,
} = useForm<PetFormValues>({
  validationSchema: petFormSchema,
  initialValues: getInitialValues(props.pet),
})

watch(() => props.pet, (nextPet) => {
  resetForm({ values: getInitialValues(nextPet) })
})

const [name] = defineField('name')
const [breedId] = defineField('breedId')
const [ageMonths] = defineField('ageMonths')
const [gender] = defineField('gender')
const [status] = defineField('status')
const [description] = defineField('description')

const isBusy = computed(() => props.pending || isSubmitting.value)

const onSubmit = handleSubmit((values) => {
  const selectedBreed = breedOptions.value.find((option) => option.value === values.breedId)

  emit('submit', {
    name: values.name,
    breedId: values.breedId,
    breedName: selectedBreed?.label ?? props.pet?.breedName ?? 'Невідома порода',
    ageMonths: values.ageMonths,
    gender: values.gender,
    status: values.status,
    description: values.description,
  })
})
</script>

<template>
  <form
    class="flex flex-col gap-4"
    novalidate
    @submit.prevent="onSubmit"
  >
    <div class="flex flex-col gap-1.5">
      <label
        for="pet-name"
        class="text-sm font-medium text-stone-700 dark:text-stone-200"
      >
        Ім’я тварини
      </label>
      <InputText
        id="pet-name"
        v-model="name"
        placeholder="Наприклад, Бруно"
        :invalid="Boolean(errors.name)"
        :disabled="isBusy"
      />
      <small
        v-if="errors.name"
        class="text-xs text-red-500"
      >
        {{ errors.name }}
      </small>
    </div>

    <div class="flex flex-col gap-1.5">
      <label
        for="pet-breed"
        class="text-sm font-medium text-stone-700 dark:text-stone-200"
      >
        Порода
      </label>
      <Select
        id="pet-breed"
        v-model="breedId"
        :options="breedOptions"
        option-label="label"
        option-value="value"
        placeholder="Оберіть породу"
        filter
        :loading="breedsLoading"
        :invalid="Boolean(errors.breedId)"
        :disabled="isBusy"
      />
      <small
        v-if="errors.breedId"
        class="text-xs text-red-500"
      >
        {{ errors.breedId }}
      </small>
      <div
        v-else-if="breedsError"
        class="flex items-center justify-between gap-2"
        role="alert"
      >
        <small class="text-xs text-amber-600 dark:text-amber-400">
          Не вдалося завантажити список порід із сервера.
        </small>
        <Button
          type="button"
          label="Повторити"
          icon="pi pi-refresh"
          severity="secondary"
          text
          size="small"
          :loading="breedsLoading"
          @click="retryBreeds"
        />
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <div class="flex flex-col gap-1.5">
        <label
          for="pet-age"
          class="text-sm font-medium text-stone-700 dark:text-stone-200"
        >
          Вік (місяців)
        </label>
        <InputNumber
          id="pet-age"
          v-model="ageMonths"
          :min="1"
          :max="240"
          :invalid="Boolean(errors.ageMonths)"
          :disabled="isBusy"
          fluid
        />
        <small
          v-if="errors.ageMonths"
          class="text-xs text-red-500"
        >
          {{ errors.ageMonths }}
        </small>
      </div>

      <div class="flex flex-col gap-1.5">
        <label
          for="pet-gender"
          class="text-sm font-medium text-stone-700 dark:text-stone-200"
        >
          Стать
        </label>
        <Select
          id="pet-gender"
          v-model="gender"
          :options="GENDER_OPTIONS"
          option-label="label"
          option-value="value"
          :invalid="Boolean(errors.gender)"
          :disabled="isBusy"
        />
        <small
          v-if="errors.gender"
          class="text-xs text-red-500"
        >
          {{ errors.gender }}
        </small>
      </div>

      <div class="flex flex-col gap-1.5">
        <label
          for="pet-status"
          class="text-sm font-medium text-stone-700 dark:text-stone-200"
        >
          Статус
        </label>
        <Select
          id="pet-status"
          v-model="status"
          :options="STATUS_OPTIONS"
          option-label="label"
          option-value="value"
          :invalid="Boolean(errors.status)"
          :disabled="isBusy"
        />
        <small
          v-if="errors.status"
          class="text-xs text-red-500"
        >
          {{ errors.status }}
        </small>
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <label
        for="pet-description"
        class="text-sm font-medium text-stone-700 dark:text-stone-200"
      >
        Опис
      </label>
      <Textarea
        id="pet-description"
        v-model="description"
        rows="3"
        placeholder="Розкажіть про характер, звички та особливості тварини"
        :invalid="Boolean(errors.description)"
        :disabled="isBusy"
      />
      <small
        v-if="errors.description"
        class="text-xs text-red-500"
      >
        {{ errors.description }}
      </small>
    </div>

    <div class="mt-2 flex justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
      <Button
        type="button"
        label="Скасувати"
        severity="secondary"
        outlined
        :disabled="isBusy"
        @click="emit('cancel')"
      />
      <Button
        type="submit"
        :label="pet ? 'Зберегти зміни' : 'Додати тварину'"
        icon="pi pi-check"
        :loading="isBusy"
        :disabled="isBusy"
      />
    </div>
  </form>
</template>
