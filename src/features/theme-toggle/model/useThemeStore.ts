import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

function applyDarkClass(isDark: boolean): void {
    if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('app-dark', isDark)
    }
}

export const useThemeStore = defineStore(
    'theme',
    () => {
        const isDark = ref(false)
        watch(
            isDark,
            (value) => {
                applyDarkClass(value)
            },
            { immediate: true },
        )

        function toggleTheme(): void {
            isDark.value = !isDark.value
        }

        function setDark(value: boolean): void {
            isDark.value = value
        }

        return { isDark, toggleTheme, setDark,}
    },
    {
        persist: true,
    },
)