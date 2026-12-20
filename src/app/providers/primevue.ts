import type { App } from 'vue'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

const PetAdoptionPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: '#fff5ef',
            100: '#ffe7d9',
            200: '#fdccb0',
            300: '#f9a87d',
            400: '#f0824b',
            500: '#df652e',
            600: '#c85220',
            700: '#a63f1a',
            800: '#85331a',
            900: '#6c2b18',
            950: '#3b1409',
        },
        colorScheme: {
            light: {
                surface: {
                    0: '#fffdf9',
                    50: '#faf5ee',
                    100: '#f3eadf',
                    200: '#e7ddd0',
                    300: '#d6c7b4',
                    400: '#b39f89',
                    500: '#8f7b66',
                    600: '#6f5d4c',
                    700: '#56473a',
                    800: '#3c3128',
                    900: '#27201a',
                    950: '#18130f',
                },
                primary: {
                    color: '{primary.600}',
                    contrastColor: '#fffdf9',
                    hoverColor: '{primary.700}',
                    activeColor: '{primary.800}',
                },
            },
            dark: {
                surface: {
                    0: '#fffdf9',
                    50: '#f7f1e8',
                    100: '#e7ddd0',
                    200: '#c9baa8',
                    300: '#a69480',
                    400: '#82715f',
                    500: '#635446',
                    600: '#4a3e34',
                    700: '#362d27',
                    800: '#29221d',
                    900: '#211b18',
                    950: '#161210',
                },
                primary: {
                    color: '{primary.400}',
                    contrastColor: '#1a1411',
                    hoverColor: '{primary.300}',
                    activeColor: '{primary.200}',
                },
            },
        },
    },
})

export function setupPrimeVue(app: App): void {
    app.use(PrimeVue, {
        theme: {
            preset: PetAdoptionPreset,
            options: {
                darkModeSelector: '.app-dark',
            },
        },
    })
    app.use(ToastService)
}