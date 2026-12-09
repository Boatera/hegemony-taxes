<script lang="ts" setup>
import { ref } from 'vue';
import { DEFAULT_IMF_POLICIES, getSettingsStore } from '@/stores/settings';
import { useClassStore } from '@/stores/classes';
import { usePolicyStore } from '@/stores/policies';
import ModalComponent from '@/components/ModalComponent.vue';
import PolicySlider from '@/components/PolicySlider.vue';

const { store, showFormula, imfPolicies, isDefaultImfPolicies } = getSettingsStore();

const isImfModalOpened = ref(false);
const isResetModalOpened = ref(false);

const openImfModal = () => {
    isImfModalOpened.value = true;
};
const closeImfModal = () => {
    isImfModalOpened.value = false;
};
const resetImfPolicies = () => {
    imfPolicies.value = { ...DEFAULT_IMF_POLICIES };
};
const toggleFormula = () => {
    showFormula.value = !showFormula.value;
};

const openResetModal = () => {
    isResetModalOpened.value = true;
};

function resetStores() {
    store.$reset();
    usePolicyStore().$reset();
    useClassStore().$reset();
    isResetModalOpened.value = false;
}

const reworkUrl = 'https://yvo-niedrich.github.io/hegemony-taxes/';
</script>

<template>
    <footer class="utility-bar">
        <div class="utility-actions">
            <button
                type="button"
                class="utility-btn"
                :class="{ active: !isDefaultImfPolicies }"
                :aria-expanded="isImfModalOpened"
                title="IMF Policy Settings"
                @click="openImfModal"
            >
                <span class="utility-icon icon-automation" aria-hidden="true" />
                <span class="utility-btn-label">{{ isDefaultImfPolicies ? 'IMF Default' : 'IMF Custom' }}</span>
            </button>

            <button
                type="button"
                class="utility-btn"
                :class="{ active: showFormula }"
                :aria-pressed="showFormula"
                title="Formulas"
                @click="toggleFormula"
            >
                <span class="utility-icon icon-formula" aria-hidden="true" />
                <span class="utility-btn-label">Formulas</span>
            </button>

            <button type="button" class="utility-btn" title="Reset" @click="openResetModal">
                <span class="utility-icon icon-reset" aria-hidden="true" />
                <span class="utility-btn-label">Reset</span>
            </button>

            <!-- <button type="button" class="utility-btn" title="Share App" @click="showQr">
                <span class="utility-icon icon-share" aria-hidden="true" />
                <span class="utility-btn-label">Share App</span>
            </button> -->
        </div>

        <div class="utility-meta">
            <span>&copy; Yvo Niedrich</span>
            <a :href="reworkUrl" target="_blank" rel="noopener">Reworked from original</a>
            <!-- <a :href="issuesUrl" target="_blank" rel="noopener">{{ appVersion }}</a>
            <a :href="licenseUrl" target="_blank" rel="noopener">MIT License</a> -->
        </div>

        <ModalComponent :show="isImfModalOpened" @modal-close="closeImfModal" name="imf-settings-modal">
            <template #header>IMF Policies</template>
            <template #content>
                <div class="imf-policy-list">
                    <PolicySlider policy="fiscal" v-model="imfPolicies.fiscal" />
                    <PolicySlider policy="labor" v-model="imfPolicies.labor" />
                    <PolicySlider policy="tax" v-model="imfPolicies.tax" />
                    <PolicySlider policy="health" v-model="imfPolicies.health" />
                    <PolicySlider policy="education" v-model="imfPolicies.education" />
                </div>
            </template>
            <template #footer>
                <div class="imf-modal-footer">
                    <button type="button" class="utility-btn" @click="resetImfPolicies">Default</button>
                    <button type="button" class="utility-btn active" @click="closeImfModal">Save</button>
                </div>
            </template>
        </ModalComponent>

        <ModalComponent :show="isResetModalOpened" @modal-close="isResetModalOpened = false">
            <template #header>Confirm Reset</template>
            <template #content>Are you sure you want to reset the apps?</template>
            <template #footer>
                <div class="imf-modal-footer">
                    <button type="button" class="utility-btn" @click="isResetModalOpened = false">Cancel</button>
                    <button type="button" class="utility-btn danger" @click="resetStores">Reset</button>
                </div>
            </template>
        </ModalComponent>
    </footer>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/breakpoints' as bp;

.imf-policy-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.imf-modal-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
}

.utility-bar {
    margin-top: 1.25rem;
    padding: 0.65rem 0.9rem;
    background-color: var(--c-console);
    border: 1px solid var(--c-console-rule);
    border-radius: var(--radius-folio);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;

    @include bp.below('md') {
        flex-direction: column;
        align-items: stretch;
        gap: 0.6rem;
    }
}

.utility-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.45rem;
}

.utility-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    height: 2rem;
    padding: 0 0.65rem;
    border-radius: var(--radius-control);
    border: 1px solid var(--c-console-rule);
    background-color: var(--c-console-well);
    color: var(--c-console-muted);
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    transition:
        background-color 0.14s var(--ease),
        border-color 0.14s var(--ease),
        color 0.14s var(--ease);

    &:hover {
        background-color: var(--c-console-raised);
        color: var(--c-console-ink);
    }

    &.active {
        border-color: var(--c-brass);
        background-color: var(--c-brass-soft);
        color: var(--c-console-ink);
    }

    &.danger {
        border-color: var(--c-warn);
        background-color: var(--c-warn);
        color: var(--c-white);
    }

    @include bp.below('sm') {
        padding: 0 0.5rem;
    }
}

.utility-icon {
    width: 1rem;
    height: 1rem;
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    filter: invert(88%);
    flex-shrink: 0;
}

.utility-btn.active .utility-icon {
    filter: invert(96%);
}

.utility-btn-label {
    white-space: nowrap;

    @include bp.below('sm') {
        font-size: 0.75rem;
    }
}

.utility-meta {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    font-size: 0.78rem;
    color: var(--c-console-muted);

    a {
        color: var(--c-console-muted);
        text-decoration: underline;
        text-underline-offset: 2px;

        &:hover {
            color: var(--c-console-ink);
            text-decoration: none;
        }
    }

    @include bp.below('md') {
        justify-content: space-between;
        padding-top: 0.45rem;
        border-top: 1px solid var(--c-console-rule);
    }
}
</style>
