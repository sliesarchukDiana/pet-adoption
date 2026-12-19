export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export interface AdoptionApplication {
    id: string
    petId: string
    petName: string
    applicantName: string
    email: string
    phone: string
    message: string
    status: ApplicationStatus
    createdAt: string
}

export type CreateApplicationPayload = Omit<AdoptionApplication, 'id' | 'createdAt' | 'status'>