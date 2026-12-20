import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { usePetStore, type PetStatus } from '@/entities/pet'
import type { AdoptionApplication, ApplicationStatus, CreateApplicationPayload } from './types'

const MIN_REVIEW_DELAY_MS = 5000
const MAX_REVIEW_DELAY_MS = 10000

function createApplicationId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID()
    }

    return `application-${Date.now()}`
}

function getReviewDelay(): number {
    return (
        MIN_REVIEW_DELAY_MS +
        Math.floor(Math.random() * (MAX_REVIEW_DELAY_MS - MIN_REVIEW_DELAY_MS + 1))
    )
}

function getReviewDecision(): Extract<ApplicationStatus, 'approved' | 'rejected'> {
    return Math.random() < 0.5 ? 'approved' : 'rejected'
}

const PET_STATUS_BY_APPLICATION_STATUS: Record<ApplicationStatus, PetStatus> = {
    pending: 'reserved',
    approved: 'adopted',
    rejected: 'available',
    cancelled: 'available',
}

export const useApplicationStore = defineStore(
    'application',
    () => {
        const applications = ref<AdoptionApplication[]>([])
        const reviewTimers = new Map<string, ReturnType<typeof globalThis.setTimeout>>()
        const petStore = usePetStore()

        const activeApplications = computed(() =>
            applications.value.filter((application) => application.status === 'pending'),
        )

        function clearReviewTimer(id: string): void {
            const timerId = reviewTimers.get(id)
            if (timerId !== undefined) {
                globalThis.clearTimeout(timerId)
                reviewTimers.delete(id)
            }
        }

        function scheduleStatusUpdate(id: string): void {
            clearReviewTimer(id)

            const timerId = globalThis.setTimeout(() => {
                reviewTimers.delete(id)
                const application = applications.value.find((item) => item.id === id)
                if (!application || application.status !== 'pending') {
                    return
                }

                setApplicationStatus(application.id, getReviewDecision())
            }, getReviewDelay())

            reviewTimers.set(id, timerId)
        }

        function restorePendingReviewTimers(): void {
            syncPetStatuses()
            applications.value
                .filter((application) => application.status === 'pending')
                .forEach((application) => scheduleStatusUpdate(application.id))
        }

        function syncPetStatus(application: Pick<AdoptionApplication, 'petId' | 'status'>): void {
            petStore.updateStatus(
                application.petId,
                PET_STATUS_BY_APPLICATION_STATUS[application.status],
            )
        }

        function syncPetStatuses(): void {
            const latestApplications = new Map<string, AdoptionApplication>()

            applications.value.forEach((application) => {
                if (!latestApplications.has(application.petId)) {
                    latestApplications.set(application.petId, application)
                }
            })

            latestApplications.forEach(syncPetStatus)
        }

        function setApplicationStatus(id: string, status: ApplicationStatus): boolean {
            const application = applications.value.find((item) => item.id === id)
            if (!application) {
                return false
            }

            application.status = status
            syncPetStatus(application)
            return true
        }

        function addApplication(payload: CreateApplicationPayload): AdoptionApplication | null {
            const hasActiveApplication = applications.value.some((application) =>
                application.petId === payload.petId && application.status === 'pending',
            )

            if (hasActiveApplication) {
                return null
            }

            const application: AdoptionApplication = {
                ...payload,
                id: createApplicationId(),
                status: 'pending',
                createdAt: new Date().toISOString(),
            }

            applications.value = [application, ...applications.value]
            syncPetStatus(application)
            scheduleStatusUpdate(application.id)
            return application
        }

        function cancelApplication(id: string): boolean {
            const application = applications.value.find((item) => item.id === id)
            if (!application || application.status !== 'pending') {
                return false
            }

            clearReviewTimer(id)
            return setApplicationStatus(id, 'cancelled')
        }

        return {
            applications,
            activeApplications,
            addApplication,
            cancelApplication,
            restorePendingReviewTimers,
        }
    },
    {
        persist: {
            afterHydrate: ({ store }) => {
                store.restorePendingReviewTimers()
            },
        },
    },
)
