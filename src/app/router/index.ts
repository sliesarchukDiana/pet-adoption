import { createRouter, createWebHistory } from 'vue-router'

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