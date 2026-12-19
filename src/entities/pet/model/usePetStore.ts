import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { CreatePetPayload, Pet, PetStatus, UpdatePetPayload } from './types'

const INITIAL_PETS: Pet[] = [
    {
        id: 'pet-1',
        name: 'Бруно',
        breedId: '68f47c5a-5115-47cd-9849-e45d3c378f12',
        breedName: 'Golden Retriever',
        ageMonths: 14,
        gender: 'male',
        description: 'Дружній та активний пес, любить прогулянки та ігри з м’ячем.',
        status: 'available',
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
    },
    {
        id: 'pet-2',
        name: 'Луна',
        breedId: 'f9643a80-af1d-422a-9f15-18d466822053',
        breedName: 'French Bulldog',
        ageMonths: 8,
        gender: 'female',
        description: 'Спокійна та лагідна, чудово підходить для квартири.',
        status: 'available',
        createdAt: '2026-12-03T12:30:00.000Z',
        updatedAt: '2026-12-03T12:30:00.000Z',
    },
    {
        id: 'pet-3',
        name: 'Макс',
        breedId: 'dd9362cc-52e0-462d-b856-fccdcf24b140',
        breedName: 'Beagle',
        ageMonths: 24,
        gender: 'male',
        description: 'Допитливий та енергійний, знає базові команди.',
        status: 'reserved',
        createdAt: '2026-12-05T15:00:00.000Z',
        updatedAt: '2026-12-05T15:00:00.000Z',
    },
]

function createPetId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID()
    }
    return `pet-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export const usePetStore = defineStore(
    'pet',
    () => {
        const pets = ref<Pet[]>(INITIAL_PETS)

        const availablePets = computed(() =>
            pets.value.filter((pet) => pet.status === 'available'),
        )

        function getPetById(id: string): Pet | undefined {
            return pets.value.find((pet) => pet.id === id)
        }

        function addPet(payload: CreatePetPayload): Pet {
            const now = new Date().toISOString()
            const newPet: Pet = {
                ...payload,
                id: createPetId(),
                status: payload.status ?? 'available',
                createdAt: now,
                updatedAt: now,
            }

            pets.value = [newPet, ...pets.value]
            return newPet
        }

        function updatePet(id: string, payload: UpdatePetPayload): Pet | null {
            const index = pets.value.findIndex((pet) => pet.id === id)
            if (index === -1) {
                return null
            }

            const existing = pets.value[index]
            if (!existing) {
                return null
            }

            const updated: Pet = {
                ...existing,
                ...payload,
                updatedAt: new Date().toISOString(),
            }

            pets.value = pets.value.map((pet) => (pet.id === id ? updated : pet))
            return updated
        }

        function removePet(id: string): boolean {
            const initialLength = pets.value.length
            pets.value = pets.value.filter((pet) => pet.id !== id)
            return pets.value.length < initialLength
        }

        function updateStatus(id: string, status: PetStatus): Pet | null {
            return updatePet(id, { status })
        }

        return {
            pets,
            availablePets,
            getPetById,
            addPet,
            updatePet,
            removePet,
            updateStatus,
        }
    },
    {
        persist: true,
    },
)
