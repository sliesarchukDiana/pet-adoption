import { createRouter, createWebHistory } from 'vue-router'
import { adoptionFormDirty } from '@/features/adoption-form'

export const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'catalog',
            component: () => import('@/pages/catalog'),
        },
        {
            path: '/breeds/:id',
            name: 'breed-details',
            component: () => import('@/pages/breed-details'),
        },
        {
            path: '/pets',
            name: 'pets',
            component: () => import('@/pages/pets'),
        },
        {
            path: '/adoption',
            name: 'adoption',
            meta: {
                confirmOnLeave: true,
            },
            component: () => import('@/pages/adoption'),
        },
        {
            path: '/favorites',
            name: 'favorites',
            component: () => import('@/pages/favorites'),
        },
        {
            path: '/:pathMatch(.*)*',
            name: 'not-found',
            component: () => import('@/pages/not-found'),
        },
    ],
})

router.beforeEach((to, from) => {
    if (from.meta.confirmOnLeave && adoptionFormDirty.value && to.name !== from.name) {
        const shouldLeave = window.confirm('Ви маєте незбережені дані форми. Вийти зі сторінки?')

        if (!shouldLeave) {
            return false
        }

        adoptionFormDirty.value = false
    }

    return true
})
