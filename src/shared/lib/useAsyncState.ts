import { ref, shallowRef } from 'vue'
import type { Ref, ShallowRef } from 'vue'

export interface UseAsyncStateReturn<T, Args extends unknown[]> {
    data: ShallowRef<T | null>
    loading: Ref<boolean>
    error: Ref<string | null>
    execute: (...args: Args) => Promise<T | null>
    retry: () => Promise<T | null>
    reset: () => void
}

function getErrorMessage(err: unknown): string {
    if (err instanceof Error && err.message) {
        return err.message
    }
    if (typeof err === 'string' && err.trim().length > 0) {
        return err
    }
    return 'Сталася невідома помилка під час завантаження даних'
}

export function useAsyncState<T, Args extends unknown[] = []>(
    asyncFn: (...args: Args) => Promise<T>,
): UseAsyncStateReturn<T, Args> {
    const data = shallowRef<T | null>(null)
    const loading = ref(false)
    const error = ref<string | null>(null)

    let lastArgs: Args | null = null
    let currentRequestId = 0

    async function execute(...args: Args): Promise<T | null> {
        lastArgs = args
        const requestId = ++currentRequestId

        loading.value = true
        error.value = null

        try {
            const result = await asyncFn(...args)
            if (requestId === currentRequestId) {
                data.value = result
            }
            return result
        } catch (err: unknown) {
            if (requestId === currentRequestId) {
                error.value = getErrorMessage(err)
            }
            return null
        } finally {
            if (requestId === currentRequestId) {
                loading.value = false
            }
        }
    }

    async function retry(): Promise<T | null> {
        if (lastArgs === null) {
            return null
        }
        return execute(...lastArgs)
    }

    function reset(): void {
        currentRequestId++
        data.value = null
        loading.value = false
        error.value = null
        lastArgs = null
    }

    return { data, loading, error, execute, retry, reset,}
}