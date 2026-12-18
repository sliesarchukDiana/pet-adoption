import { onScopeDispose, ref, watch } from 'vue'
import type { Ref } from 'vue'

export function useDebounce<T>(source: Ref<T>, delay = 300): Ref<T> {
    const debouncedValue = ref(source.value) as Ref<T>
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    watch(source, (value) => {
        if (timeoutId) {
            clearTimeout(timeoutId)
        }

        timeoutId = setTimeout(() => {
            debouncedValue.value = value
        }, delay)
    })

    onScopeDispose(() => {
        if (timeoutId) {
            clearTimeout(timeoutId)
        }
    })

    return debouncedValue
}
