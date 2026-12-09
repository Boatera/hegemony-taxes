import { computed } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { useStorage } from '@vueuse/core';

export interface ImfPolicies {
    fiscal: number;
    labor: number;
    tax: number;
    health: number;
    education: number;
}

export const DEFAULT_IMF_POLICIES: ImfPolicies = {
    fiscal: 2, // 1C
    labor: 2, // 2C
    tax: 0, // 3A
    health: 1, // 4B
    education: 2, // 5C
};

export const useSettingsStore = defineStore('settings', () => {
    const showFormula = useStorage('settings.showFormula', false);
    const imfPolicies = useStorage<ImfPolicies>('settings.imfPolicies', { ...DEFAULT_IMF_POLICIES });

    const isDefaultImfPolicies = computed(
        () =>
            imfPolicies.value.fiscal === DEFAULT_IMF_POLICIES.fiscal &&
            imfPolicies.value.labor === DEFAULT_IMF_POLICIES.labor &&
            imfPolicies.value.tax === DEFAULT_IMF_POLICIES.tax &&
            imfPolicies.value.health === DEFAULT_IMF_POLICIES.health &&
            imfPolicies.value.education === DEFAULT_IMF_POLICIES.education,
    );

    function $reset() {
        showFormula.value = false;
        imfPolicies.value = { ...DEFAULT_IMF_POLICIES };
    }

    return {
        showFormula,
        imfPolicies,
        isDefaultImfPolicies,
        $reset,
    };
});

export const getSettingsStore = () => {
    const store = useSettingsStore();
    return { store, ...storeToRefs(store) };
};
