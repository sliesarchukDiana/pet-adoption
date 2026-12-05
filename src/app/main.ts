import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import { pinia } from './providers/pinia'
import { setupPrimeVue } from './providers/primevue'
import './styles/main.css'

const app = createApp(App)

app.use(pinia)
app.use(router)
setupPrimeVue(app)

app.mount('#app')