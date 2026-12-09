<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { getSettingsStore } from '@/stores/settings';

const props = defineProps({
    iconClass: {
        type: String,
        default: '',
    },
    showToggle: {
        type: Boolean,
        default: true,
    },
    showDetails: {
        type: Boolean,
        default: true,
    },
});

const { showFormula } = getSettingsStore();
const localShowFormula = ref<boolean | null>(null);

watch(showFormula, () => {
    localShowFormula.value = null;
});

const formulaVisible = computed(() => props.showDetails && (localShowFormula.value ?? showFormula.value));

function toggleFormula() {
    localShowFormula.value = !formulaVisible.value;
}
</script>

<template>
    <div class="tax-receipt" :class="{ detailed: formulaVisible }">
        <div v-if="formulaVisible" class="tax-receipt-details">
            <slot name="details" />
        </div>

        <div class="tax-receipt-summary">
            <button
                v-if="showToggle"
                type="button"
                class="tax-receipt-toggle"
                :aria-expanded="formulaVisible"
                title="Formulas"
                aria-label="Formulas"
                @click="toggleFormula"
            >
                <span class="tax-receipt-toggle-icon" :class="iconClass" aria-hidden="true" />
            </button>

            <span class="tax-receipt-label">
                <slot name="label" />
            </span>

            <span class="tax-receipt-result tabular-num">
                <slot name="result">
                    <slot />
                </slot>
            </span>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.tax-receipt {
    margin-top: auto;
    border-top: 1px solid var(--c-rule);
    background-color: var(--faction-tint, var(--c-vellum-alt));
    border-bottom-left-radius: var(--radius-folio);
    border-bottom-right-radius: var(--radius-folio);
}

.tax-receipt-details {
    padding: 0.55rem 1rem 0.45rem;
    background-color: rgba(255, 255, 255, 0.65);
    border-bottom: 1px solid var(--c-rule);
}

.tax-receipt-summary {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.6rem 1rem;
}

.tax-receipt-toggle {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-control);
    border: 1px solid var(--c-rule-strong);
    background-color: var(--c-white);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition:
        background-color 0.14s var(--ease),
        border-color 0.14s var(--ease);

    &:hover {
        background-color: var(--c-vellum-hover);
        border-color: var(--c-ink);
    }
}

.tax-receipt-toggle-icon {
    width: 1.1rem;
    height: 1.1rem;
    background-image: url('@/assets/icon-formula.svg');
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
}

.tax-receipt.detailed .tax-receipt-toggle-icon {
    background-image: url('@/assets/icon-formula.svg');
}

.tax-receipt:not(.detailed) .tax-receipt-toggle-icon.icon-imf {
    background-image: url('@/assets/icon-imf-logo.svg');
    width: 1.25rem;
    height: 1.25rem;
}

.tax-receipt-label {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--c-ink-muted);
    margin-right: auto;
}

.tax-receipt-result {
    font-family: var(--font-display);
    font-size: 1.55rem;
    line-height: 1;
    color: var(--c-ink);
    display: inline-flex;
    align-items: baseline;
    gap: 0.25rem;
}
</style>
