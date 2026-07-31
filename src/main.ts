import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { VueQueryPlugin  } from '@tanstack/vue-query';
import { createPinia } from 'pinia';
import VueDatePicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';

createApp(App).use(router).use(createPinia()).use(VueQueryPlugin).component('VueDatePicker', VueDatePicker).mount('#app')
