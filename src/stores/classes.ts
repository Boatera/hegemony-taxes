import { defineStore, storeToRefs } from 'pinia';
import { useStorage } from '@vueuse/core';

export const useClassStore = defineStore('classes', () => {
    const population = useStorage('classes.population', 3);
    const mBusinesses = useStorage('classes.mBusinesses', 2);
    const mEmployments = useStorage('classes.mEmployments', 2);
    const cIncome = useStorage('classes.cIncome', 120);
    const cBusinesses = useStorage('classes.cBusinesses', 3);
    const cRevenue = useStorage('classes.cRevenue', 120);
    const cWages = useStorage('classes.cWages', 0);
    const cFoodSold = useStorage('classes.cFoodSold', 0);
    const cFoodPrice = useStorage('classes.cFoodPrice', 9);
    const sTreasury = useStorage('classes.sTreasury', 150);
    const sWages = useStorage('classes.sWages', 0);
    const sLoans = useStorage('classes.sLoans', 0);
    if (sLoans.value > 0 && sLoans.value <= 10) {
        sLoans.value *= 50;
    }
    const normalizedLoans = Math.max(0, Math.min(450, Math.round(sLoans.value / 50) * 50));
    if (sLoans.value !== normalizedLoans) {
        sLoans.value = normalizedLoans;
    }
    const sFoodSold = useStorage('classes.sFoodSold', 0);
    const sImportTax = useStorage('classes.sImportTax', 5);
    const sCompaniesSold = useStorage('classes.sCompaniesSold', 0);
    const sCrisisResponse = useStorage('classes.sCrisisResponse', 0);

    function $reset() {
        population.value = 3;
        mBusinesses.value = 2;
        mEmployments.value = 2;
        cIncome.value = 120;
        cBusinesses.value = 3;
        cRevenue.value = 120;
        cWages.value = 60;
        cFoodSold.value = 0;
        cFoodPrice.value = 12;
        sTreasury.value = 150;
        sWages.value = 60;
        sLoans.value = 0;
        sFoodSold.value = 0;
        sImportTax.value = 5;
        sCompaniesSold.value = 0;
        sCrisisResponse.value = 0;
    }

    return {
        population,
        mBusinesses,
        mEmployments,
        cIncome,
        cBusinesses,
        cRevenue,
        cWages,
        cFoodSold,
        cFoodPrice,
        sTreasury,
        sWages,
        sLoans,
        sFoodSold,
        sImportTax,
        sCompaniesSold,
        sCrisisResponse,
        $reset,
    };
});

export const getClassStore = () => {
    const store = useClassStore();
    return { store, ...storeToRefs(store) };
};
