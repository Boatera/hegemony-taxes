<script setup lang="ts">
const { min, max, format, indicatorClass } = defineProps<{
    min: number | string;
    max: number | string;
    indicatorClass?: string;
    format?: (x: number) => string | number;
}>();

const value = defineModel('value', { default: 0, type: Number });
const indicator = defineModel('indicator', {
    default: undefined,
    type: Number,
});

function setValue(num: number) {
    value.value = num;
}

function _(num: number) {
    return num - 1 + Number(min);
}

function count() {
    return Number(max) - Number(min);
}
</script>

<template>
    <div class="track-slider" :class="{ tight: count() > 9 }">
        <div class="track-stops no-select">
            <button
                v-for="i in count() + 1"
                :key="i"
                type="button"
                class="track-stop tabular-num"
                :class="{
                    active: value == _(i),
                    [indicatorClass || 'indicator-warn']: indicator == _(i),
                }"
                :aria-pressed="value == _(i)"
                @click="() => setValue(_(i))"
            >
                {{ format ? format(_(i)) : _(i) }}
            </button>
        </div>
        <input class="track-range" type="range" v-model.number="value" :min="min" :max="max" step="1" />
    </div>
</template>

<style lang="scss" scoped>
.track-slider {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    width: 100%;
}

.track-stops {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 3px;
    background-color: var(--c-vellum-alt);
    border: 1px solid var(--c-rule);
    border-radius: var(--radius-control);
    padding: 3px;
}

.track-stop {
    height: 2.1rem;
    border: none;
    border-radius: 2px;
    background: transparent;
    color: var(--c-ink-muted);
    font-family: var(--font-display);
    font-size: 1.05rem;
    line-height: 1;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
        background-color 0.14s var(--ease),
        color 0.14s var(--ease);

    &:hover:not(.active) {
        background-color: var(--c-vellum-hover);
        color: var(--c-ink);
    }

    &.active {
        background-color: var(--faction-color, var(--c-ink));
        color: var(--c-white);
    }
}

.tight .track-stop {
    font-size: 0.92rem;
    height: 1.9rem;
}

.track-range {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 1.25rem;
    background: transparent;
    cursor: pointer;
    margin: 0;

    &::-webkit-slider-runnable-track {
        height: 4px;
        border-radius: 2px;
        background-color: var(--c-rule-strong);
    }

    &::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 1rem;
        height: 1rem;
        border-radius: 50%;
        background-color: var(--faction-color, var(--c-ink));
        border: 2px solid var(--c-white);
        box-shadow: 0 1px 3px rgba(16, 27, 33, 0.35);
        margin-top: -6px;
        transition: transform 0.12s var(--ease);
    }

    &::-moz-range-track {
        height: 4px;
        border-radius: 2px;
        background-color: var(--c-rule-strong);
    }

    &::-moz-range-thumb {
        width: 1rem;
        height: 1rem;
        border-radius: 50%;
        background-color: var(--faction-color, var(--c-ink));
        border: 2px solid var(--c-white);
        box-shadow: 0 1px 3px rgba(16, 27, 33, 0.35);
        transition: transform 0.12s var(--ease);
    }

    &:hover::-webkit-slider-thumb,
    &:hover::-moz-range-thumb {
        transform: scale(1.15);
    }
}
</style>
