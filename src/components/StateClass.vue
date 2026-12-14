<script setup lang="ts">
import { computed } from 'vue';
import { getPolicyStore } from '@/stores/policies';
import { getClassStore } from '@/stores/classes';
import { calculateCapitalistTaxes } from '@/utils/corporateTax';
import { calculateStateImf } from '@/utils/stateImf';
import NumberSlider from '@/components/NumberSlider.vue';
import Tooltip from '@/components/Tooltip.vue';

const importTaxOptions = [5, 10] as const;

const { fiscal, tax, taxMultiplier, incomeTax, imfActive } = getPolicyStore();
const {
    sTreasury,
    sWages,
    sLoans,
    sFoodSold,
    sImportTax,
    sCompaniesSold,
    sCrisisResponse,
    population,
    mBusinesses,
    mEmployments,
    cBusinesses,
    cRevenue,
    cWages,
    cFoodSold,
    cFoodPrice,
} = getClassStore();

const sImportTaxIndex = computed({
    get: () => {
        const idx = importTaxOptions.indexOf(sImportTax.value as (typeof importTaxOptions)[number]);
        return idx >= 0 ? idx : 0;
    },
    set: (idx: number) => {
        sImportTax.value = importTaxOptions[idx] ?? 5;
    },
});

const sLoanSliderValue = computed({
    get: () => sLoans.value / 50,
    set: (value: number) => {
        sLoans.value = value * 50;
    },
});

const sCoverNeedsIncome = computed(() => sFoodSold.value * sImportTax.value);
const fiscalLetter = computed(() => ['A', 'B', 'C'][fiscal.value] ?? 'A');

const imfState = computed(() =>
    calculateStateImf({
        treasury: sTreasury.value,
        wages: sWages.value,
        coverNeedsIncome: sCoverNeedsIncome.value,
        existingLoanMoney: sLoans.value,
        fiscalPolicy: fiscal.value,
    }),
);

const totalTaxesCollected = computed(() => {
    const wTax = incomeTax.value * population.value;
    const mTax = incomeTax.value * mEmployments.value + taxMultiplier.value * mBusinesses.value;
    const cTax = calculateCapitalistTaxes({
        revenue: cRevenue.value,
        wages: cWages.value,
        foodSold: cFoodSold.value,
        foodPrice: cFoodPrice.value,
        businesses: cBusinesses.value,
        taxPolicy: tax.value,
        taxMultiplier: taxMultiplier.value,
    }).totalTax;
    return wTax + mTax + cTax;
});

const isImfState = computed(() => imfState.value.imfAlertTriggered || imfActive.value);
const companiesSoldIncome = computed(() => (isImfState.value ? sCompaniesSold.value : 0));
const crisisResponseIncome = computed(() => (isImfState.value ? sCrisisResponse.value : 0));
const imfLoanDeduction = computed(() => (isImfState.value ? imfState.value.totalLoans * 55 : 0));
const treasuryBeforeImfLoanPayment = computed(
    () => imfState.value.treasuryAfterWages + companiesSoldIncome.value + crisisResponseIncome.value,
);
const treasuryAfterImfLoanPayment = computed(() =>
    Math.max(0, treasuryBeforeImfLoanPayment.value - imfLoanDeduction.value),
);

const finalTreasury = computed(
    () => treasuryAfterImfLoanPayment.value + totalTaxesCollected.value,
);

</script>

<template>
    <article class="ledger-folio state-class">
        <header class="folio-header">
            <div class="folio-identity">
                <div class="folio-emblem" aria-hidden="true">
                    <div class="parameter-icon icon-business-s" />
                </div>
                <h2 class="folio-title">State</h2>
            </div>
        </header>

        <div class="folio-body">
            <div class="state-grid">

                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="Money in the Treasury at the end of the action phase.">
                            <span class="folio-field-label">Treasury</span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="999" :intervalTimeout="40" v-model.number="sTreasury" />
                </div>

                <div class="folio-field">
                    <div class="folio-field-label-row">
                        <Tooltip text="Wages you paid to workers during the production phase.">
                            <span class="folio-field-label">Wages</span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="995" :step="5" :intervalTimeout="100" v-model.number="sWages" />
                </div>

                <div class="cover-needs-box full-width">
                    <div class="cover-needs-header">
                        <Tooltip text="Money you get from food imported during Cover Needs.">
                            <span class="folio-field-label">Cover Needs</span>
                        </Tooltip>
                        <span class="cover-needs-subtotal tabular-num">
                            +{{ sCoverNeedsIncome }}
                            <vardis />
                        </span>
                    </div>

                    <div class="cover-needs-controls">
                        <div class="folio-field">
                            <div class="folio-field-label-row">
                                <span class="cover-needs-sublabel">Food Sold</span>
                            </div>
                            <NumberInput :min="0" :max="20" v-model.number="sFoodSold" />
                        </div>

                        <div class="folio-field">
                            <div class="folio-field-label-row">
                                <span class="cover-needs-sublabel">Import Tax</span>
                            </div>
                            <NumberSlider :min="0" :max="1" :format="(x: number) => importTaxOptions[x]" v-model:value="sImportTaxIndex" />
                        </div>
                    </div>

                </div>

                <div class="folio-field full-width">
                    <div class="folio-field-label-row">
                        <Tooltip text="State Loan money at the end of the action phase, in increments of 50.">
                            <span class="folio-field-label">Loans</span>
                        </Tooltip>
                        <span class="state-loans-value tabular-num">{{ sLoans }} <vardis /></span>
                    </div>
                    <NumberSlider :min="0" :max="7" :format="(value: number) => value * 50" v-model:value="sLoanSliderValue" />
                </div>

                <div v-if="isImfState" class="folio-field imf-companies-sold">
                    <div class="folio-field-label-row">
                        <Tooltip text="Money gained from selling Public Companies during IMF Intervention.">
                            <span class="folio-field-label">Companies Sold</span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="999" :intervalTimeout="40" v-model.number="sCompaniesSold" />
                </div>

                <div v-if="isImfState" class="folio-field imf-crisis-response">
                    <div class="folio-field-label-row">
                        <Tooltip text="Money gained from Crisis Response Card during IMF Intervention if using Crisis Response mini expansion.">
                            <span class="folio-field-label">Crisis Response</span>
                        </Tooltip>
                    </div>
                    <NumberInput :min="0" :max="999" :intervalTimeout="40" v-model.number="sCrisisResponse" />
                </div>

            </div>

        </div>

        <div class="state-receipts">
            <TaxFormula :show-toggle="false" :show-details="false" class="no-select state-imf-receipt">
                <template #label>Loans Left</template>

                <template #result>
                    <span class="state-loans-result" :class="{ 'indicator-warn': imfState.imfAlertTriggered }">

                        <span class="state-loans-money">{{ imfState.totalLoans * 50 }} <vardis /></span>
                    </span>
                </template>
            </TaxFormula>

            <TaxFormula class="no-select">
                <template #details>
                    <div class="formula-row">
                        <span class="formula-row-label">Treasury After Wages</span>
                        <span class="formula-row-math">
                            <span>{{ sTreasury }} <vardis /></span>
                            <span>&minus;</span>
                            <span>{{ sWages }} <vardis /></span>
                            <span class="formula-row-equals">= {{ imfState.netTreasury }} <vardis /></span>
                        </span>
                    </div>
                    <div v-if="imfState.deficit > 0" class="formula-row">
                        <span class="formula-row-label">New Loans Needed</span>
                        <span class="formula-row-math">
                            <span class="formula-row-equals"
                                >+{{ imfState.neededLoans }} Loans ({{ imfState.neededLoans * 50 }} <vardis />)</span
                            >
                        </span>
                    </div>
                    <div v-if="imfState.deficit > 0 || sCoverNeedsIncome > 0" class="formula-row">
                        <span class="formula-row-label">Treasury During IMF Check</span>
                        <span class="formula-row-math">
                            <span>{{ imfState.netTreasury }} <vardis /></span>
                            <template v-if="imfState.neededLoans > 0">
                                <span>&plus;</span>
                                <span>{{ imfState.neededLoans * 50 }} <vardis /></span>
                            </template>
                            <template v-if="sCoverNeedsIncome > 0">
                                <span>&plus;</span>
                                <span>{{ sCoverNeedsIncome }} <vardis /></span>
                            </template>
                            <span class="formula-row-equals">= {{ imfState.cashAfterWages }} <vardis /></span>
                        </span>
                    </div>
                    <div v-if="imfState.loansRepaid > 0" class="formula-row">
                        <span class="formula-row-label">Loans Repaid</span>
                        <span class="formula-row-math">
                            <span>{{ imfState.loansRepaid }} &times; 55 <vardis /></span>
                            <span class="formula-row-equals">(&minus;{{ imfState.repaymentCost }} <vardis />)</span>
                        </span>
                    </div>
                    <div v-else-if="imfState.imfAlertTriggered && imfState.loansNeededToRepay > 0" class="formula-row">
                        <span class="formula-row-label">Repayment Needed</span>
                        <span class="formula-row-math">
                            <span>{{ imfState.loansNeededToRepay }} &times; 55 <vardis /></span>
                            <span class="formula-row-equals">= {{ imfState.repaymentCostNeeded }} <vardis /></span>
                        </span>
                    </div>
                    <div v-if="isImfState" class="formula-row">
                        <span class="formula-row-label">Treasury After Loan Payment</span>
                        <span class="formula-row-math">
                            <span>{{ imfState.treasuryAfterWages }} <vardis /></span>
                            <template v-if="companiesSoldIncome > 0">
                                <span>&plus;</span>
                                <span>{{ companiesSoldIncome }} <vardis /></span>
                            </template>
                            <template v-if="crisisResponseIncome > 0">
                                <span>&plus;</span>
                                <span>{{ crisisResponseIncome }} <vardis /></span>
                            </template>
                            <template v-if="imfLoanDeduction > 0">
                                <span>&minus;</span>
                                <span>{{ imfLoanDeduction }} <vardis /></span>
                            </template>
                            <span class="formula-row-equals">= {{ treasuryAfterImfLoanPayment }} <vardis /></span>
                        </span>
                    </div>
                    <div class="formula-row">
                        <span class="formula-row-label">Tax Revenue</span>
                        <span class="formula-row-math">
                            <span>{{ treasuryAfterImfLoanPayment }} <vardis /></span>
                            <span>&plus;</span>
                            <span>{{ totalTaxesCollected }} <vardis /></span>
                            <span class="formula-row-equals">= {{ finalTreasury }} <vardis /></span>
                        </span>
                    </div>
                </template>

                <template #label>State Treasury</template>

                <template #result>
                    {{ finalTreasury }}
                    <vardis />
                </template>
            </TaxFormula>
        </div>
    </article>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/breakpoints' as bp;

.state-class {
    --faction-color: var(--c-class-state);
    --faction-tint: var(--c-class-state-tint);
}

.state-grid {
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

.imf-companies-sold {
    background-color: var(--c-warn-bg);
    border: 1px solid #fca5a5;
    border-left: 4px solid var(--c-warn);
    border-radius: var(--radius-control);
    padding: 0.65rem 0.75rem;
}

.imf-crisis-response {
    background-color: var(--c-warn-bg);
    border: 1px solid #fca5a5;
    border-left: 4px solid var(--c-warn);
    border-radius: var(--radius-control);
    padding: 0.65rem 0.75rem;
}

.state-receipts {
    margin-top: auto;
    display: flex;
    flex-direction: column;
}

.state-imf-receipt {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
}

.state-loans-result {
    font-size: 1.25rem;
}

.state-loans-value {
    display: inline-flex;
    align-items: baseline;
    gap: 0.2rem;
    color: var(--c-class-state);
    font-family: var(--font-display);
    font-size: 1.2rem;
    line-height: 1;
}
</style>
