<script setup lang="ts">
import { computed, ref } from 'vue';
import { getPolicyStore } from '@/stores/policies';
import { getSettingsStore } from '@/stores/settings';
import { getClassStore } from '@/stores/classes';
import { calculateStateImf } from '@/utils/stateImf';
import ModalComponent from '@/components/ModalComponent.vue';

const { store, fiscal, laborValue, tax, health, education, taxMultiplier, incomeTax, imfActive, imfRelevant } =
    getPolicyStore();
const { imfPolicies } = getSettingsStore();
const { sTreasury, sWages, sLoans, sFoodSold, sImportTax } = getClassStore();
const showImfConfirmation = ref(false);
const imfConfirmationAction = ref<'activate' | 'deactivate' | null>(null);
const emit = defineEmits<{
    'settle-state-treasury': [];
}>();

const imfAlertTriggered = computed(() =>
    calculateStateImf({
        treasury: sTreasury.value,
        wages: sWages.value,
        coverNeedsIncome: sFoodSold.value * sImportTax.value,
        existingLoanMoney: sLoans.value,
        fiscalPolicy: fiscal.value,
    }).imfAlertTriggered,
);

function toggleImf() {
    if (imfActive.value) {
        imfConfirmationAction.value = 'deactivate';
        showImfConfirmation.value = true;
        return;
    }

    if (!imfAlertTriggered.value) {
        imfConfirmationAction.value = 'activate';
        showImfConfirmation.value = true;
        return;
    }

    store.$imf(true, imfPolicies.value);
}

function confirmImfActivation() {
    showImfConfirmation.value = false;
    imfConfirmationAction.value = null;
    store.$imf(true, imfPolicies.value);
}

function confirmImfDeactivation() {
    showImfConfirmation.value = false;
    imfConfirmationAction.value = null;
    emit('settle-state-treasury');
    store.$imf(true, imfPolicies.value);
}

const policyLetters = ['A', 'B', 'C'];
const policyRecap = computed(() => [
    { number: 1, className: 'policy-fiscal', value: policyLetters[fiscal.value] ?? 'A' },
    { number: 2, className: 'policy-labor', value: policyLetters[laborValue.value] ?? 'A' },
    { number: 3, className: 'policy-tax', value: policyLetters[tax.value] ?? 'A' },
    { number: 4, className: 'policy-health', value: policyLetters[health.value] ?? 'A' },
    { number: 5, className: 'policy-education', value: policyLetters[education.value] ?? 'A' },
]);
</script>

<template>
    <header class="mandate-plaque no-select">
        <div class="mandate-title-row">
            <h1 class="mandate-brand">Hegemony Taxes</h1>
            <button
                type="button"
                class="imf-switch"
                :class="{ active: imfActive, warning: imfAlertTriggered && !imfActive }"
                :aria-pressed="imfActive"
                :title="imfAlertTriggered && !imfActive ? 'IMF Intervention triggered. Activate IMF.' : 'Toggle IMF Intervention'"
                :aria-label="imfAlertTriggered && !imfActive ? 'IMF Intervention triggered. Activate IMF.' : 'Toggle IMF Intervention'"
                @click="toggleImf"
            >
                <span class="imf-switch-icon icon-imf" :class="{ inverted: imfActive, 'inverted-50': !imfActive }" />
                <span class="imf-switch-text">{{ imfActive ? 'IMF Intervenes' : 'IMF' }}</span>
                <span v-if="imfAlertTriggered && !imfActive" class="imf-switch-warning" aria-hidden="true">!</span>
            </button>
        </div>

        <div v-if="imfAlertTriggered || imfActive" class="imf-trigger-alert" role="alert">
            <span class="imf-trigger-icon" aria-hidden="true">!</span>
            <span v-if="imfActive">IMF Intervention Triggered!</span>
            <span v-if="!imfActive">Don't forget to click the IMF button.</span>
        </div>

        <div class="mandate-metrics">
            <div class="mandate-metric">
                <span class="metric-label">
                    <span class="metric-icon icon-tax-multiplier" aria-hidden="true" />
                    Employment Tax Multiplier
                </span>
                <span class="metric-value tabular-num">
                    {{ taxMultiplier }}
                    <!-- <vardis color="#E8A825" stroke="#E8A825" /> -->
                </span>
            </div>

            <div class="mandate-metric" :class="{ soft: !imfRelevant }">
                <span class="metric-label">Income Tax Multiplier</span>
                <span class="metric-value tabular-num" :class="{ 'indicator-warn': imfRelevant }">
                    {{ incomeTax }}
                    <!-- <vardis color="#EEF2F5" stroke="#EEF2F5" /> -->
                </span>
            </div>
        </div>

        <div class="mandate-policy-recap" aria-label="Current policies">
            <span
                v-for="policy in policyRecap"
                :key="policy.number"
                class="policy-recap-item"
                :class="policy.className"
                :aria-label="`Policy ${policy.number}: ${policy.value}`"
            >
                <span class="policy-recap-number">{{ policy.number }}</span>
                <span class="policy-recap-value">{{ policy.value }}</span>
            </span>
        </div>
    </header>

    <ModalComponent
        :show="showImfConfirmation"
        @modal-close="
            showImfConfirmation = false;
            imfConfirmationAction = null;
        "
    >
        <template #header>{{ imfConfirmationAction === 'deactivate' ? 'End IMF Intervention' : 'Confirm IMF Intervention' }}</template>
        <template #content>
            <template v-if="imfConfirmationAction === 'deactivate'">
                Are you sure you want to end the IMF intervention?
            </template>
            <template v-else>
                The IMF check does not require intervention. Do you want to activate IMF anyway?
            </template>
        </template>
        <template #footer>
            <div class="imf-confirm-actions">
                <button
                    type="button"
                    class="imf-confirm-button"
                    @click="
                        showImfConfirmation = false;
                        imfConfirmationAction = null;
                    "
                >
                    Cancel
                </button>
                <button
                    v-if="imfConfirmationAction === 'deactivate'"
                    type="button"
                    class="imf-confirm-button confirm"
                    @click="confirmImfDeactivation"
                >
                    Yes
                </button>
                <button v-else type="button" class="imf-confirm-button confirm" @click="confirmImfActivation">Yes</button>
            </div>
        </template>
    </ModalComponent>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/breakpoints' as bp;

.mandate-plaque {
    background-color: var(--c-console);
    border: 1px solid var(--c-console-rule);
    border-top: 4px solid var(--c-brass);
    border-radius: var(--radius-folio);
    padding: 0.75rem 0.9rem;
    display: flex;
    flex-direction: column;
    gap: 0.7rem;

    @include bp.below('md') {
        position: sticky;
        top: 0;
        z-index: 20;
        padding: 0.55rem 0.75rem;
        gap: 0.45rem;
        box-shadow: 0 6px 18px rgba(10, 17, 22, 0.7);
    }
}

.mandate-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    padding-bottom: 0.55rem;
    border-bottom: 1px solid var(--c-console-rule);

    @include bp.below('md') {
        padding-bottom: 0.4rem;
    }
}

.mandate-brand {
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 400;
    letter-spacing: 0.03em;
    line-height: 1;
    color: var(--c-console-ink);

    @include bp.below('md') {
        font-size: 1.15rem;
    }
}

.imf-switch {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.6rem;
    border-radius: var(--radius-control);
    border: 1px solid var(--c-console-rule);
    background-color: var(--c-console-well);
    color: var(--c-console-muted);
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    transition:
        background-color 0.15s var(--ease),
        border-color 0.15s var(--ease),
        color 0.15s var(--ease);

    &:hover {
        background-color: var(--c-console-raised);
        color: var(--c-console-ink);
    }

    &.active {
        background-color: var(--c-warn);
        border-color: #f87171;
        color: var(--c-white);
    }

    &.warning {
        border-color: var(--c-warn);
        color: var(--c-warn-bg);
    }
}

.imf-switch-icon {
    width: 1.25rem;
    height: 1.25rem;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    flex-shrink: 0;
}

.imf-switch-warning,
.imf-trigger-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: var(--c-warn);
    color: var(--c-white);
    font-weight: 900;
}

.imf-switch-warning {
    width: 1.1rem;
    height: 1.1rem;
    font-size: 0.8rem;
}

.imf-trigger-alert {
    padding: 0.55rem 0.75rem;
    background-color: var(--c-warn-bg);
    border: 1px solid #fca5a5;
    border-left: 4px solid var(--c-warn);
    border-radius: var(--radius-control);
    display: flex;
    align-items: center;
    gap: 0.65rem;
    color: #991b1b;
    font-size: 0.88rem;
    font-weight: 700;
    line-height: 1.3;
}

.imf-trigger-icon {
    width: 1.35rem;
    height: 1.35rem;
    font-size: 1rem;
}

.imf-confirm-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
}

.imf-confirm-button {
    min-height: 2rem;
    padding: 0 0.65rem;
    border: 1px solid var(--c-console-rule);
    border-radius: var(--radius-control);
    background-color: var(--c-console-well);
    color: var(--c-console-ink);
    font-weight: 700;
    cursor: pointer;

    &:hover {
        background-color: var(--c-console-raised);
    }

    &.confirm {
        border-color: var(--c-warn);
        background-color: var(--c-warn);
        color: var(--c-white);
    }
}

.mandate-metrics {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.65rem;
}

.mandate-metric {
    background-color: var(--c-console-well);
    border: 1px solid var(--c-console-rule);
    border-radius: var(--radius-control);
    padding: 0.45rem 0.65rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
}

.mandate-policy-recap {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.35rem;
}

.policy-recap-item {
    min-width: 0;
    --recap-accent: var(--c-policy-fiscal);
    --recap-ink: var(--c-white);
    background-color: var(--recap-accent);
    border: 1px solid var(--recap-accent);
    border-radius: var(--radius-control);
    padding: 0.35rem 0.25rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.15rem;
    color: var(--recap-ink);
}

.policy-recap-item.policy-labor {
    --recap-accent: var(--c-policy-labor);
}

.policy-recap-item.policy-tax {
    --recap-accent: var(--c-policy-tax);
}

.policy-recap-item.policy-health {
    --recap-accent: var(--c-policy-health);
}

.policy-recap-item.policy-education {
    --recap-accent: var(--c-policy-education);
    --recap-ink: var(--c-policy-education-ink);
}

.policy-recap-number {
    font-size: 0.65rem;
    font-weight: 700;
    line-height: 1;
}

.policy-recap-value {
    font-family: var(--font-display);
    font-size: 1.05rem;
    line-height: 1;
    color: var(--recap-ink);
}

.metric-label {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.82rem;
    color: var(--c-console-muted);
    line-height: 1.15;
}

.metric-icon {
    width: 1.15rem;
    height: 1.15rem;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    flex-shrink: 0;
}

.metric-value {
    font-family: var(--font-display);
    font-size: 1.55rem;
    line-height: 1;
    color: var(--c-console-ink);
    display: inline-flex;
    align-items: baseline;
    gap: 0.2rem;
    flex-shrink: 0;

    @include bp.below('md') {
        font-size: 1.35rem;
    }
}
</style>
