import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './app/router'
import { persistenciaDemo } from './app/persistencia'
import './style.css'

const pinia = createPinia()
pinia.use(persistenciaDemo)

createApp(App).use(pinia).use(router).mount('#app')
