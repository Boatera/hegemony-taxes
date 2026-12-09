<!-- eslint-disable vue/multi-word-component-names -->
<script lang="ts" setup>
import { computed, ref } from 'vue';
import { onClickOutside } from '@vueuse/core';

const props = defineProps({
    text: {
        type: String,
        required: true,
    },
    position: {
        type: String,
        default: 'bottom',
    },
    tooltipId: {
        type: String,
        default: 'tooltip__text',
    },
});

const forceVisibility = ref(false);
let timer = null as any;

const tooltipClasses = computed(() => ({
    tooltip__text: true,
    [`tooltip--${props.position}`]: true,
    visible: forceVisibility.value,
}));

const formattedText = computed(() => {
    let html = props.text;
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    return html;
});

function forceShow() {
    if (forceVisibility.value) {
        return forceUnshow();
    }
    forceVisibility.value = true;
    timer = setTimeout(forceUnshow, 4000);
}

function forceUnshow() {
    forceVisibility.value = false;
    if (timer) {
        clearTimeout(timer);
        timer = null;
    }
}

const target = ref(null);
onClickOutside(target, forceUnshow);
</script>

<template>
    <div ref="target" class="tooltip-wrapper">
        <button type="button" class="tooltip-trigger" :aria-describedby="tooltipId" @click="forceShow">
            <slot />
        </button>
        <span :class="tooltipClasses" role="tooltip" :id="tooltipId" v-html="formattedText"></span>
    </div>
</template>

<style lang="scss">
.tooltip-wrapper {
    position: relative;
    display: inline-flex;
    align-items: center;
}

.tooltip-trigger {
    appearance: none;
    border: none;
    background: transparent;
    padding: 0;
    margin: 0;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: help;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    text-decoration: underline;
    text-decoration-style: dotted;
    text-decoration-color: var(--c-rule-strong);
    text-underline-offset: 3px;

    &:hover {
        text-decoration-color: var(--c-ink);
    }
}

.tooltip__text {
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
    transition:
        opacity 0.15s var(--ease),
        visibility 0.15s var(--ease);

    text-align: left;
    color: var(--c-console-ink);
    background-color: var(--c-desk);
    border: 1px solid var(--c-console-rule);
    font-size: 0.82rem;
    line-height: 1.4;
    font-weight: 400;

    padding: 0.45rem 0.65rem;
    border-radius: var(--radius-control);
    width: max-content;
    max-width: min(17rem, 72vw);
    box-shadow: 0 6px 16px rgba(10, 17, 22, 0.35);

    position: absolute;
    z-index: 30;

    em {
        font-style: italic;
    }

    strong {
        font-weight: 700;
        color: var(--c-brass);
    }
}

.tooltip-wrapper .tooltip__text.visible,
.tooltip-wrapper:hover .tooltip__text,
.tooltip-trigger:focus-visible + .tooltip__text {
    visibility: visible;
    opacity: 1;
}

.tooltip--top {
    bottom: calc(100% + 6px);
    left: 0;
}

.tooltip--bottom {
    top: calc(100% + 6px);
    left: 0;
}

.tooltip--left {
    bottom: 0;
    right: calc(100% + 6px);
}

.tooltip--right {
    bottom: 0;
    left: calc(100% + 6px);
}
</style>
