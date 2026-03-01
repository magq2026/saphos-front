import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router' 
import authStore from './composables/useAuth';

const app = createApp(App)

app.use(authStore);
app.use(router) 
app.mount('#app')
