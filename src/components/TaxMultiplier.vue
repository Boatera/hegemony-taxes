<script setup lang="ts">
import { getPolicyStore } from '@/stores/policies';
import { getSettingsStore } from '@/stores/settings';

const { store, taxMultiplier, incomeTax, imfActive, imfRelevant } = getPolicyStore();
const { imfPolicies } = getSettingsStore();
</script>

<template>
    <header class="mandate-plaque no-select">
        <div class="mandate-title-row">
            <h1 class="mandate-brand">Hegemony Taxes</h1>
            <button
                type="button"
                class="imf-switch"
                :class="{ active: imfActive }"
                :aria-pressed="imfActive"
                title="Toggle IMF Intervention"
                aria-label="Toggle IMF Intervention"
                @click="() => store.$imf(true, imfPolicies)"
            >
                <span class="imf-switch-icon icon-imf" :class="{ inverted: imfActive, 'inverted-50': !imfActive }" />
                <span class="imf-switch-text">{{ imfActive ? 'IMF Intervenes' : 'IMF' }}</span>
            </button>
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
    </header>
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
}

.imf-switch-icon {
    width: 1.25rem;
    height: 1.25rem;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    flex-shrink: 0;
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
