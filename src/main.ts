import './assets/main.scss';

import App from './App.vue';
import { createApp } from 'vue';
import { createPinia } from 'pinia';

import NumberInput from '@/components/NumberInput.vue';
import TaxFormula from '@/components/TaxFormula.vue';
import VardisIcon from '@/components/VardisIcon.vue';

const app = createApp(App);

app.use(createPinia());

app.component(NumberInput.name ?? 'NumberInput', NumberInput);
app.component('TaxFormula', TaxFormula);

// eslint-disable-next-line vue/multi-word-component-names
app.component('vardis', VardisIcon);

app.mount('#app');
