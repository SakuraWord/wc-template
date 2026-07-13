import { createApp } from 'vue';
import App from './App.vue';
import { WcVue3Plugin } from '@wc/vue3';

createApp(App).use(WcVue3Plugin).mount('#app');
