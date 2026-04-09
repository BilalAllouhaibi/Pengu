import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index'
import store from './store/index'
import './assets/reset.css'
import './assets/themes.css'

createApp(App).use(router).use(store).mount('#app')
window.__store__ = store
