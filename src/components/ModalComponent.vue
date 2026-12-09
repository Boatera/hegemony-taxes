<script lang="ts" setup>
import { useSlots, ref, onMounted, onUnmounted } from 'vue';
import { onClickOutside } from '@vueuse/core';

const slots = useSlots();
const hasSlot = (name: string) => !!slots[name];

const props = defineProps({
    show: Boolean,
});

const emit = defineEmits(['modal-close']);

const target = ref(null);
onClickOutside(target, () => emit('modal-close'));

function onKeydown(event: KeyboardEvent) {
    if (props.show && event.key === 'Escape') {
        emit('modal-close');
    }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
    <Teleport to="body">
        <div v-if="show" class="modal-mask" role="dialog" aria-modal="true">
            <div class="modal-wrapper">
                <div class="modal-container" ref="target" @click.stop>
                    <div class="modal-header">
                        <span class="modal-title"><slot name="header" /></span>
                        <button type="button" class="modal-close" aria-label="Close" @click="$emit('modal-close')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <slot name="content" />
                    </div>
                    <div v-if="hasSlot('footer')" class="modal-footer">
                        <slot name="footer" />
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style lang="scss" scoped>
.modal-mask {
    position: fixed;
    z-index: 9998;
    inset: 0;
    background-color: rgba(10, 17, 22, 0.78);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    color: var(--c-console-ink);
}

.modal-wrapper {
    width: 100%;
    max-width: 25rem;
}

.modal-container {
    background-color: var(--c-console);
    border: 1px solid var(--c-console-rule);
    border-top: 4px solid var(--c-brass);
    border-radius: var(--radius-folio);
    box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55);
    overflow: hidden;
}

.modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--c-console-rule);
}

.modal-title {
    font-family: var(--font-display);
    font-size: 1.25rem;
    letter-spacing: 0.02em;
}

.modal-close {
    width: 2rem;
    height: 2rem;
    border-radius: var(--radius-control);
    border: 1px solid var(--c-console-rule);
    background-color: var(--c-console-well);
    color: var(--c-console-ink);
    font-size: 1.3rem;
    line-height: 1;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.14s var(--ease);

    &:hover {
        background-color: var(--c-console-raised);
    }
}

.modal-body {
    padding: 1.25rem 1rem;
}

.modal-footer {
    border-top: 1px solid var(--c-console-rule);
    padding: 0.65rem 1rem;
    text-align: center;
}
</style>
