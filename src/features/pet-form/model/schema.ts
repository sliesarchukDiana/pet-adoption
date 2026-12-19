import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

const rawPetFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, 'Введіть ім’я (мінімум 2 символи)')
        .max(50, 'Ім’я не може перевищувати 50 символів'),
    breedId: z
        .string()
        .min(1, 'Оберіть породу'),
    ageMonths: z
        .number({ invalid_type_error: 'Вкажіть вік у місяцях' })
        .int('Вік має бути цілим числом')
        .min(1, 'Вік має бути від 1 місяця')
        .max(240, 'Вік не може перевищувати 240 місяців'),
    gender: z.enum(['male', 'female'], {
        errorMap: () => ({ message: 'Оберіть стать' }),
    }),
    status: z.enum(['available', 'reserved', 'adopted'], {
        errorMap: () => ({ message: 'Оберіть статус' }),
    }),
    description: z
        .string()
        .trim()
        .min(10, 'Опис має містити щонайменше 10 символів')
        .max(500, 'Опис не може перевищувати 500 символів'),
})

export type PetFormValues = z.infer<typeof rawPetFormSchema>

export const petFormSchema = toTypedSchema(rawPetFormSchema)
