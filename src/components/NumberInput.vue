<script lang="ts">
import { defineComponent } from 'vue';

const isNaN = Number.isNaN || window.isNaN;
const REGEXP_NUMBER = /^-?(?:\d+|\d+\.\d+|\.\d+)(?:[eE][-+]?\d+)?$/;
const REGEXP_DECIMALS = /\.\d*(?:0|9){10}\d*$/;
const normalizeDecimalNumber = (value: number, times = 100000000000) =>
    REGEXP_DECIMALS.test(String(value)) ? Math.round(value * times) / times : value;

const setInterval = window.setInterval;
const clearInterval = window.clearInterval;
const setTimeout = window.setTimeout;

export default defineComponent({
    name: 'NumberInput',

    props: {
        attrs: {
            type: Object,
            default: undefined,
        },

        center: Boolean,
        disabled: Boolean,

        inline: Boolean,

        max: {
            type: Number,
            default: Infinity,
        },

        min: {
            type: Number,
            default: -Infinity,
        },

        intervalDelay: {
            type: Number,
            default: 350,
        },

        intervalTimeout: {
            type: Number,
            default: 150,
        },

        name: {
            type: String,
            default: undefined,
        },

        placeholder: {
            type: String,
            default: undefined,
        },

        readonly: Boolean,
        rounded: Boolean,

        size: {
            type: String,
            default: undefined,
        },

        step: {
            type: Number,
            default: 1,
        },

        modelValue: {
            type: Number,
            default: NaN,
        },
    },

    emits: ['update:modelValue'],

    data() {
        return {
            value: NaN,
            touchActive: false,
            activeIntervals: [] as any[],
        };
    },

    computed: {
        increasable(): boolean {
            return isNaN(this.value) || this.value < this.max;
        },
        decreasable(): boolean {
            return isNaN(this.value) || this.value > this.min;
        },
    },

    watch: {
        modelValue: {
            immediate: true,
            handler(newValue, oldValue) {
                if (
                    // Avoid triggering change event when created
                    !(isNaN(newValue) && typeof oldValue === 'undefined') &&
                    // Avoid infinite loop
                    newValue !== this.value
                ) {
                    this.setValue(newValue);
                }
            },
        },
    },

    methods: {
        isNaN,
        change(event: any) {
            this.setValue(event.target.value);
        },
        paste(event: ClipboardEvent) {
            const clipboardData = event.clipboardData || (window as any).clipboardData;
            if (clipboardData && !REGEXP_NUMBER.test(clipboardData.getData('text'))) {
                event.preventDefault();
            }
        },

        touchStarted(fn: Function) {
            this.touchActive = true;
            fn();
            setTimeout(() => {
                if (!this.touchActive) return;
                this.activeIntervals.push(
                    setInterval(() => {
                        if (this.touchActive) fn();
                    }, this.intervalTimeout),
                );
            }, this.intervalDelay);
        },
        touchEnded() {
            this.touchActive = false;
            let i = 0;
            while ((i = this.activeIntervals.pop())) {
                clearInterval(i);
            }
        },
        decrease() {
            if (this.decreasable) {
                let { value } = this;

                if (isNaN(value)) {
                    value = 0;
                }

                this.setValue(normalizeDecimalNumber(value - this.step));
            }
        },

        /**
         * Increase the value.
         */
        increase() {
            if (this.increasable) {
                let { value } = this;

                if (isNaN(value)) {
                    value = 0;
                }

                this.setValue(normalizeDecimalNumber(value + this.step));
            }
        },

        /**
         * Set new value and dispatch change event.
         * @param {number} value - The new value to set.
         */
        setValue(value: number) {
            const oldValue = this.value;
            let newValue = typeof value !== 'number' ? parseFloat(value) : value;

            if (!isNaN(newValue)) {
                if (this.min <= this.max) {
                    newValue = Math.min(this.max, Math.max(this.min, newValue));
                }

                if (this.rounded) {
                    newValue = Math.round(newValue);
                }
            }

            this.value = newValue;

            if (newValue === oldValue) {
                // Force to override the number in the input box (#13).
                (this.$refs.input as HTMLInputElement).value = String(newValue);
            }

            this.$emit('update:modelValue', newValue, oldValue);
        },
    },
});
</script>

<template>
    <div class="number-input">
        <button
            class="number-input-button number-input-button-minus"
            type="button"
            aria-label="Decrease value"
            :disabled="disabled || readonly || !decreasable"
            @mousedown.prevent="touchStarted(decrease)"
            @touchstart.prevent="touchStarted(decrease)"
            @mouseup.prevent="touchEnded"
            @touchend.prevent="touchEnded"
            @mouseout="touchEnded"
            @keydown.enter.prevent="decrease"
            @keydown.space.prevent="decrease"
        />
        <input
            ref="input"
            class="number-input-input tabular-num"
            v-bind="attrs"
            type="number"
            :name="name"
            :value="isNaN(value) ? '' : value"
            :min="min"
            :max="max"
            :step="step"
            :readonly="readonly"
            :disabled="disabled || (!decreasable && !increasable)"
            :placeholder="placeholder"
            autocomplete="off"
            @change="change"
            @paste="paste"
        />
        <button
            class="number-input-button number-input-button-plus"
            type="button"
            aria-label="Increase value"
            :disabled="disabled || readonly || !increasable"
            @mousedown.prevent="touchStarted(increase)"
            @touchstart.prevent="touchStarted(increase)"
            @mouseup.prevent="touchEnded"
            @touchend.prevent="touchEnded"
            @mouseout="touchEnded"
            @keydown.enter.prevent="increase"
            @keydown.space.prevent="increase"
        />
    </div>
</template>

<style lang="scss" scoped>
.number-input {
    display: grid;
    grid-template-columns: 2.55rem 1fr 2.55rem;
    align-items: stretch;
    width: 100%;
    height: 2.6rem;
    border-radius: var(--radius-control);
    border: 1px solid var(--c-rule-strong);
    background-color: var(--c-white);
    overflow: hidden;
    transition: border-color 0.15s var(--ease);

    &:focus-within {
        border-color: var(--faction-color, var(--c-ink));
    }
}

.number-input-input {
    -moz-appearance: textfield;
    appearance: textfield;
    width: 100%;
    min-width: 0;
    border: none;
    background: transparent;
    text-align: center;
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--c-ink);
    padding: 0 0.25rem;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
    }

    &:focus {
        outline: none;
    }

    &:disabled,
    &[readonly] {
        background-color: var(--c-vellum-alt);
        color: var(--c-ink-muted);
    }
}

.number-input-button {
    position: relative;
    border: none;
    background-color: var(--c-vellum-alt);
    cursor: pointer;
    padding: 0;
    transition:
        background-color 0.14s var(--ease),
        opacity 0.14s var(--ease);

    &.number-input-button-minus {
        border-right: 1px solid var(--c-rule);
    }

    &.number-input-button-plus {
        border-left: 1px solid var(--c-rule);
    }

    &::before,
    &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background-color: var(--c-ink);
        transition: background-color 0.14s var(--ease);
    }

    &::before {
        width: 0.7rem;
        height: 2px;
    }

    &::after {
        width: 2px;
        height: 0.7rem;
    }

    &.number-input-button-minus::after {
        display: none;
    }

    &:hover:not(:disabled) {
        background-color: var(--c-vellum-hover);
    }

    &:active:not(:disabled) {
        background-color: var(--c-rule);
    }

    &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }
}
</style>
