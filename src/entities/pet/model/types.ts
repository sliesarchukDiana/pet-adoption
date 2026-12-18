export type PetStatus = 'available' | 'reserved' | 'adopted'

export type PetGender = 'male' | 'female'

export interface Pet {
    id: string
    name: string
    breedId: string
    breedName: string
    ageMonths: number
    gender: PetGender
    description: string
    status: PetStatus
    createdAt: string
    updatedAt: string
}

export type CreatePetPayload = Omit<Pet, 'id' | 'createdAt' | 'updatedAt' | 'status'> & {
    status?: PetStatus
}

export type UpdatePetPayload = Partial<Omit<Pet, 'id' | 'createdAt' | 'updatedAt'>>
