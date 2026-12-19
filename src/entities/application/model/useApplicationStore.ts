import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { AdoptionApplication, CreateApplicationPayload } from './types'

function createApplicationId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID()
    }

    return `application-${Date.now()}`
}

export const useApplicationStore = defineStore(
    'application',
    () => {
        const applications = ref<AdoptionApplication[]>([])

        const activeApplications = computed(() =>
            applications.value.filter((application) => application.status === 'pending'),
        )

        function addApplication(payload: CreateApplicationPayload): AdoptionApplication {
            const application: AdoptionApplication = {
                ...payload,
                id: createApplicationId(),
                status: 'pending',
                createdAt: new Date().toISOString(),
            }

            applications.value = [application, ...applications.value]
            return application
        }

        function cancelApplication(id: string): boolean {
            const application = applications.value.find((item) => item.id === id)
            if (!application || application.status !== 'pending') {
                return false
            }

            application.status = 'cancelled'
            return true
        }

        return {
            applications,
            activeApplications,
            addApplication,
            cancelApplication,
        }
    },
    {
        persist: true,
    },
)
