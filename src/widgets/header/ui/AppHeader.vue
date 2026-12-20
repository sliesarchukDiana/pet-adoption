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
    class="sticky top-0 z-30 border-b border-cream-300/90 bg-cream-50/90 backdrop-blur-md dark:border-espresso-700/90 dark:bg-espresso-900/90"
  >
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
      <RouterLink
        to="/"
        class="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100"
      >
        <img
          src="/favicon.svg"
          alt="icon"
          aria-hidden="true"
          class="h-9 w-9 rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-105"
        >
        <span class="font-display text-xl">Pet Adoption</span>
      </RouterLink>

      <nav
        aria-label="Основна навігація"
        class="hidden items-center gap-1 rounded-full border border-cream-300/80 bg-cream-100/80 p-1 md:flex dark:border-espresso-700 dark:bg-espresso-950/70"
      >
        <RouterLink
          v-for="item in NAV_ITEMS"
          :key="item.name"
          :to="item.to"
          class="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:bg-cream-200/80 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-espresso-800 dark:hover:text-stone-100"
          exact-active-class="bg-brand-600! text-cream-50! shadow-xs dark:bg-brand-500! dark:text-espresso-950!"
        >
          <i
            :class="item.icon"
            class="text-xs"
            aria-hidden="true"
          />
          <span>{{ item.label }}</span>
          <Badge
            v-if="item.showBadge && favoritesCount > 0"
            :value="favoritesCount"
            severity="contrast"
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
      class="border-t border-cream-300 bg-cream-50 px-4 py-3 md:hidden dark:border-espresso-700 dark:bg-espresso-900"
    >
      <ul class="flex flex-col gap-1">
        <li
          v-for="item in NAV_ITEMS"
          :key="item.name"
        >
          <RouterLink
            :to="item.to"
            class="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-cream-200/70 dark:text-stone-200 dark:hover:bg-espresso-800"
            exact-active-class="bg-brand-100 text-brand-800 dark:bg-brand-950/80 dark:text-brand-300"
          >
            <span class="flex items-center gap-2.5">
              <i
                :class="item.icon"
                aria-hidden="true"
              />
              <span>{{ item.label }}</span>
            </span>
            <Badge
              v-if="item.showBadge && favoritesCount > 0"
              :value="favoritesCount"
            />
          </RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>