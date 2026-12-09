<script setup lang="ts">
import { computed } from 'vue';
import Tooltip from '@/components/Tooltip.vue';
import { getPolicyStore } from '@/stores/policies';
import { getClassStore } from '@/stores/classes';
import { getSettingsStore } from '@/stores/settings';

const { showFormula } = getSettingsStore();
const { incomeTax, imfRelevant, taxMultiplier } = getPolicyStore();
const { mEmployments, mBusinesses } = getClassStore();

const mIncomeTax = computed(() => incomeTax.value * mEmployments.value);
const employmentTax = computed(() => taxMultiplier.value * mBusinesses.value);
const totalTax = computed(() => mIncomeTax.value + employmentTax.value);
</script>

<template>
    <article class="ledger-folio middle-class">
        <header class="folio-header">
            <div class="folio-identity">
                <div class="folio-emblem" aria-hidden="true">
                    <div class="parameter-icon icon-business-m" />
                </div>
                <h2 class="folio-title">Middle Class</h2>
            </div>
        </header>

        <div class="folio-body">
            <div class="middle-grid">
                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="The number of Companies, other than your own, where you have Workers">
                            <span class="folio-field-label"> Employer Companies </span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="21" v-model.number="mEmployments" />
                </div>

                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="**Operational** Companies you own">
                            <span class="folio-field-label"> Operational Companies </span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="8" v-model.number="mBusinesses" />
                </div>
            </div>
        </div>

        <TaxFormula class="no-select">
            <template #details>
                <div class="formula-row">
                    <span class="formula-row-label">Income Tax</span>
                    <span class="formula-row-math">
                        <span>{{ mEmployments }}</span>
                        <span>&times;</span>
                        <span :class="{ 'indicator-warn': imfRelevant }">
                            {{ incomeTax }}
                            <vardis />
                        </span>
                        <span class="formula-row-equals">= {{ mIncomeTax }} <vardis /></span>
                    </span>
                </div>

                <div class="formula-row">
                    <span class="formula-row-label">Employment Tax</span>
                    <span class="formula-row-math">
                        <span>{{ taxMultiplier }} <vardis /></span>
                        <span>&times;</span>
                        <span>{{ mBusinesses }}</span>
                        <span class="formula-row-equals">= {{ employmentTax }} <vardis /></span>
                    </span>
                </div>
            </template>

            <template #label>Tax Due</template>

            <template #result>
                <span :class="{ 'indicator-warn': !showFormula && imfRelevant }">
                    {{ totalTax }}
                    <vardis />
                </span>
            </template>
        </TaxFormula>
    </article>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/breakpoints' as bp;

.middle-class {
    --faction-color: var(--c-class-middle);
    --faction-tint: var(--c-class-middle-tint);
}

.middle-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;

    @include bp.below('sm') {
        grid-template-columns: 1fr;
    }
}
</style>
