<script setup lang="ts">
import { computed, ref } from 'vue';
import { getPolicyStore } from '@/stores/policies';

const { fiscal, labor, tax, health, education, imfLabor, imfRelevant } = getPolicyStore();

const props = defineProps<{
    policy?: 'fiscal' | 'labor' | 'tax' | 'health' | 'education';
    modelValue?: number;
}>();

const emit = defineEmits<{
    'update:modelValue': [value: number];
}>();

function policyIndex(name: string | undefined) {
    switch (name) {
        case 'fiscal':
            return 1;
        case 'labor':
            return 2;
        case 'tax':
            return 3;
        case 'health':
            return 4;
        case 'education':
            return 5;
        default:
            return 0;
    }
}

const policyNumber = computed(() => policyIndex(props.policy));

const policyName = computed(() => {
    return ['Unknown Policy', 'Fiscal Policy', 'Labor Market', 'Taxation', 'Healthcare & Benefits', 'Education'][policyNumber.value];
});

const isControlled = computed(() => props.modelValue !== undefined);
const storePolicyRef = [ref(-1), fiscal, labor, tax, health, education][policyNumber.value];

const currentValue = computed({
    get: () => (isControlled.value ? props.modelValue! : storePolicyRef.value),
    set: (val: number) => {
        if (isControlled.value) {
            emit('update:modelValue', val);
        } else {
            storePolicyRef.value = val;
        }
    },
});

const indicatorValue = computed(() => (!isControlled.value && props.policy === 'labor' ? imfLabor.value : -1));

const slots = [
    { value: 0, label: 'A' },
    { value: 1, label: 'B' },
    { value: 2, label: 'C' },
];

function selectSlot(val: number) {
    currentValue.value = val;
}

function onKeydown(event: KeyboardEvent, current: number) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        currentValue.value = Math.min(2, current + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        currentValue.value = Math.max(0, current - 1);
    }
}
</script>

<template>
    <section
        class="policy-track no-select"
        :class="[`policy-${props.policy}`, { soft: isControlled || !imfRelevant }]"
        :aria-label="policyName"
    >
        <div class="policy-badge thin" aria-hidden="true">{{ policyNumber }}</div>

        <div class="policy-main">
            <h2 class="policy-title">{{ policyName }}</h2>

            <div class="policy-slots" role="radiogroup" :aria-label="policyName">
                <button
                    v-for="slot in slots"
                    :key="slot.value"
                    type="button"
                    role="radio"
                    class="policy-slot"
                    :class="{ active: currentValue === slot.value }"
                    :aria-checked="currentValue === slot.value"
                    @click="selectSlot(slot.value)"
                    @keydown="onKeydown($event, slot.value)"
                >
                    <span :class="{ 'indicator-warn': indicatorValue === slot.value }">{{ slot.label }}</span>
                </button>
            </div>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/breakpoints' as bp;

.policy-track {
    --policy-accent: var(--c-policy-fiscal);
    --policy-active-ink: var(--c-white);

    background-color: var(--c-console);
    border: 1px solid var(--c-console-rule);
    border-radius: var(--radius-folio);
    display: grid;
    grid-template-columns: 2.75rem 1fr;
    overflow: hidden;

    &.policy-fiscal {
        --policy-accent: var(--c-policy-fiscal);
    }

    &.policy-labor {
        --policy-accent: var(--c-policy-labor);
    }

    &.policy-tax {
        --policy-accent: var(--c-policy-tax);
    }

    &.policy-health {
        --policy-accent: var(--c-policy-health);
    }

    &.policy-education {
        --policy-accent: var(--c-policy-education);
        --policy-active-ink: var(--c-policy-education-ink);
    }
}

.policy-badge {
    background-color: var(--policy-accent);
    color: var(--policy-active-ink);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.55rem;
    line-height: 1;
}

.policy-main {
    padding: 0.55rem 0.7rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;

    @include bp.below('sm') {
        padding: 0.5rem 0.65rem;
    }
}

.policy-title {
    font-size: 0.94rem;
    font-weight: 700;
    color: var(--c-console-ink);
    line-height: 1.2;
}

.policy-slots {
    display: grid;
    grid-template-columns: repeat(3, 2.5rem);
    background-color: var(--c-console-well);
    border: 1px solid var(--c-console-rule);
    border-radius: var(--radius-control);
    padding: 2px;
    gap: 2px;
    flex-shrink: 0;
}

.policy-slot {
    height: 2.15rem;
    border: none;
    border-radius: 2px;
    background-color: transparent;
    color: var(--c-console-muted);
    font-family: var(--font-display);
    font-size: 1.05rem;
    letter-spacing: 0.03em;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition:
        background-color 0.14s var(--ease),
        color 0.14s var(--ease);

    &:hover:not(.active) {
        background-color: var(--c-console-raised);
        color: var(--c-console-ink);
    }

    &.active {
        background-color: var(--policy-accent);
        color: var(--policy-active-ink);
    }
}
</style>
