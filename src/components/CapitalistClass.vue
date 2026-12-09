<script setup lang="ts">
import { computed } from 'vue';
import { getPolicyStore } from '@/stores/policies';
import { getClassStore } from '@/stores/classes';
import { calculateCapitalistTaxes } from '@/utils/corporateTax';
import NumberSlider from '@/components/NumberSlider.vue';
import Tooltip from '@/components/Tooltip.vue';

const foodPrices = [9, 12, 15] as const;

const { tax, taxMultiplier } = getPolicyStore();
const { cBusinesses, cRevenue, cWages, cFoodSold, cFoodPrice } = getClassStore();

const taxLetter = computed(() => ['A', 'B', 'C'][tax.value] ?? 'A');

const cFoodPriceIndex = computed({
    get: () => {
        const idx = foodPrices.indexOf(cFoodPrice.value as (typeof foodPrices)[number]);
        return idx >= 0 ? idx : 0;
    },
    set: (idx: number) => {
        cFoodPrice.value = foodPrices[idx] ?? 9;
    },
});

const capitalistSummary = computed(() =>
    calculateCapitalistTaxes({
        revenue: cRevenue.value,
        wages: cWages.value,
        foodSold: cFoodSold.value,
        foodPrice: cFoodPrice.value,
        businesses: cBusinesses.value,
        taxPolicy: tax.value,
        taxMultiplier: taxMultiplier.value,
    }),
);
</script>

<template>
    <article class="ledger-folio capitalist-class">
        <header class="folio-header">
            <div class="folio-identity">
                <div class="folio-emblem" aria-hidden="true">
                    <div class="parameter-icon icon-business-c" />
                </div>
                <h2 class="folio-title">Capitalist Class</h2>
            </div>
        </header>

        <div class="folio-body">
            <div class="capitalist-grid">
                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="Money in the revenue area at the end of the action phase.">
                            <span class="folio-field-label">Revenue</span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="999" :intervalTimeout="40" v-model.number="cRevenue" />
                </div>

                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="Wages you paid to workers during production phase.">
                            <span class="folio-field-label">Wages</span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="995" :step="5" :intervalTimeout="100" v-model.number="cWages" />
                </div>

                <div class="cover-needs-box full-width">
                    <div class="cover-needs-header">
                        <Tooltip text="Money you get from food sold during cover needs phase.">
                            <span class="folio-field-label">Cover Needs</span>
                        </Tooltip>
                        <span class="cover-needs-subtotal tabular-num">
                            +{{ capitalistSummary.foodRevenue }}
                            <vardis />
                        </span>
                    </div>

                    <div class="cover-needs-controls">
                        <div class="folio-field">
                            <div class="folio-field-label-row">
                                <span class="cover-needs-sublabel">Food Sold</span>
                            </div>
                            <NumberInput :min="0" :max="20" v-model.number="cFoodSold" />
                        </div>

                        <div class="folio-field">
                            <div class="folio-field-label-row">
                                <span class="cover-needs-sublabel">Food Price</span>
                            </div>
                            <NumberSlider :min="0" :max="2" :format="(x: number) => foodPrices[x]" v-model:value="cFoodPriceIndex" />
                        </div>
                    </div>
                </div>

                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="Revenue before taxes">
                            <span class="folio-field-label">Gross Revenue</span>
                        </Tooltip>
                    </div>
                    <div class="gross-income-box tabular-num">
                        {{ capitalistSummary.grossIncome }}
                        <vardis />
                    </div>
                </div>

                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="**Operational** Companies you own">
                            <span class="folio-field-label"> Operational Companies </span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="12" v-model.number="cBusinesses" />
                </div>
            </div>
        </div>

        <TaxFormula class="no-select">
            <template #details>
                <div class="formula-row">
                    <span class="formula-row-label">Employment Tax</span>
                    <span class="formula-row-math">
                        <span>{{ taxMultiplier }} <vardis /></span>
                        <span>&times;</span>
                        <span>{{ cBusinesses }}</span>
                        <span class="formula-row-equals">= {{ capitalistSummary.employmentTax }} <vardis /></span>
                    </span>
                </div>

                <div class="formula-row">
                    <span class="formula-row-label">Taxable Income</span>
                    <span class="formula-row-math">
                        <span>{{ capitalistSummary.grossIncome }} <vardis /></span>
                        <span>&minus;</span>
                        <span>{{ capitalistSummary.employmentTax }} <vardis /></span>
                        <span class="formula-row-equals">= {{ capitalistSummary.taxableIncome }} <vardis /></span>
                    </span>
                </div>

                <div class="formula-row">
                    <span class="formula-row-label">Corporate Tax</span>
                    <span class="formula-row-math">
                        <span>{{ capitalistSummary.taxableIncome }} <vardis /></span>
                        <span>({{ capitalistSummary.corporateTaxBracket }}, Tax {{ taxLetter }})</span>
                        <span class="formula-row-equals">= {{ capitalistSummary.corporateTax }} <vardis /></span>
                    </span>
                </div>
            </template>

            <template #label>Tax Due</template>

            <template #result>
                {{ capitalistSummary.totalTax }}
                <vardis />
            </template>
        </TaxFormula>
    </article>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/breakpoints' as bp;

.capitalist-class {
    --faction-color: var(--c-class-capitalist);
    --faction-tint: var(--c-class-capitalist-tint);
}

.capitalist-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;

    .full-width {
        grid-column: 1 / -1;
    }

    @include bp.below('sm') {
        grid-template-columns: 1fr;
    }
}

.gross-income-box {
    height: 2.6rem;
    border-radius: var(--radius-control);
    border: 1px dashed var(--c-rule-strong);
    background-color: var(--c-vellum-alt);
    color: var(--c-ink);
    font-size: 1.15rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
}
</style>
