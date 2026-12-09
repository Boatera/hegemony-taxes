<script setup lang="ts">
import { computed } from 'vue';
import NumberSlider from '@/components/NumberSlider.vue';
import Tooltip from '@/components/Tooltip.vue';
import { getPolicyStore } from '@/stores/policies';
import { getClassStore } from '@/stores/classes';
import { getSettingsStore } from '@/stores/settings';

const { showFormula } = getSettingsStore();
const { incomeTax, imfRelevant } = getPolicyStore();
const { population } = getClassStore();

const wIncomeTax = computed(() => incomeTax.value * population.value);
</script>

<template>
    <article class="ledger-folio working-class">
        <header class="folio-header">
            <div class="folio-identity">
                <div class="folio-emblem" aria-hidden="true">
                    <div class="parameter-icon icon-workers" />
                </div>
                <h2 class="folio-title">Working Class</h2>
            </div>
        </header>

        <div class="folio-body">
            <div class="folio-field">
                <div class="folio-field-label-row">
                    <Tooltip text="Population Size (the lower number of the population track)">
                        <span class="folio-field-label">Population</span>
                    </Tooltip>
                    <span class="worker-pop-value tabular-num">{{ population }}</span>
                </div>
                <NumberSlider :min="3" :max="10" v-model:value="population" />
            </div>
        </div>

        <TaxFormula class="no-select">
            <template #details>
                <div class="formula-row">
                    <span class="formula-row-label">Income Tax</span>
                    <span class="formula-row-math">
                        <span>{{ population }}</span>
                        <span>&times;</span>
                        <span :class="{ 'indicator-warn': imfRelevant }">
                            {{ incomeTax }}
                            <vardis />
                        </span>
                        <span class="formula-row-equals">= {{ wIncomeTax }} <vardis /></span>
                    </span>
                </div>
            </template>

            <template #label>Tax Due</template>

            <template #result>
                <span :class="{ 'indicator-warn': !showFormula && imfRelevant }">
                    {{ wIncomeTax }}
                    <vardis />
                </span>
            </template>
        </TaxFormula>
    </article>
</template>

<style lang="scss" scoped>
.working-class {
    --faction-color: var(--c-class-worker);
    --faction-tint: var(--c-class-worker-tint);
}

.worker-pop-value {
    font-family: var(--font-display);
    font-size: 1.2rem;
    line-height: 1;
    color: var(--c-class-worker);
}
</style>
