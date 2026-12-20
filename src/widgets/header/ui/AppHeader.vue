<script setup lang="ts">
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ThemeToggle } from '@/features/theme-toggle'

interface Props {
  favoritesCount?: number
}

withDefaults(defineProps<Props>(), {
  favoritesCount: 0,
})

interface NavItem {
  label: string
  to: string
  name: string
  icon: string
  showBadge?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Каталог порід', to: '/', name: 'catalog', icon: 'pi pi-book' },
  { label: 'Тварини', to: '/pets', name: 'pets', icon: 'pi pi-heart' },
  { label: 'Заявки', to: '/adoption', name: 'adoption', icon: 'pi pi-file-edit' },
  { label: 'Обране', to: '/favorites', name: 'favorites', icon: 'pi pi-star', showBadge: true },
]

const route = useRoute()
const isMobileMenuOpen = ref(false)

watch(
    () => route.fullPath,
    () => {
      isMobileMenuOpen.value = false
    },
)

function toggleMobileMenu(): void {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs dark:border-stone-800 dark:bg-stone-900/95"
  >
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
      <RouterLink
        to="/"
        class="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100"
      >
        <i
          class="pi pi-paw text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
        <span>Pet Adoption</span>
      </RouterLink>

      <nav
        aria-label="Основна навігація"
        class="hidden items-center gap-1 md:flex"
      >
        <RouterLink
          v-for="item in NAV_ITEMS"
          :key="item.name"
          :to="item.to"
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          exact-active-class="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          <i
            :class="item.icon"
            aria-hidden="true"
          />
          <span>{{ item.label }}</span>
          <Badge
            v-if="item.showBadge && favoritesCount > 0"
            :value="favoritesCount"
            severity="success"
          />
        </RouterLink>
      </nav>

      <div class="flex items-center gap-1">
        <ThemeToggle />
        <Button
          class="md:hidden!"
          :icon="isMobileMenuOpen ? 'pi pi-times' : 'pi pi-bars'"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="mobile-navigation"
          aria-label="Меню навігації"
          severity="secondary"
          text
          rounded
          @click="toggleMobileMenu"
        />
      </div>
    </div>

    <nav
      v-if="isMobileMenuOpen"
      id="mobile-navigation"
      aria-label="Мобільна навігація"
      class="border-t border-stone-200 bg-white px-4 py-3 md:hidden dark:border-stone-800 dark:bg-stone-900"
    >
      <ul class="flex flex-col gap-1">
        <li
          v-for="item in NAV_ITEMS"
          :key="item.name"
        >
          <RouterLink
            :to="item.to"
            class="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
            exact-active-class="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <span class="flex items-center gap-2">
              <i
                :class="item.icon"
                aria-hidden="true"
              />
              <span>{{ item.label }}</span>
            </span>
            <Badge
              v-if="item.showBadge && favoritesCount > 0"
              :value="favoritesCount"
              severity="success"
            />
          </RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>