<script setup lang="ts">
import Button from 'primevue/button'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useThemeStore } from '../model/useThemeStore'

const themeStore = useThemeStore()
const { isDark } = storeToRefs(themeStore)

const buttonLabel = computed(() =>
    isDark.value ? 'Увімкнути світлу тему' : 'Увімкнути темну тему',
)
</script>

<template>
  <Button
    :icon="isDark ? 'pi pi-sun' : 'pi pi-moon'"
    :aria-label="buttonLabel"
    :title="buttonLabel"
    severity="secondary"
    text
    rounded
    @click="themeStore.toggleTheme"
  />
</template>