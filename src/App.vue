<script setup lang="ts">
import { ref } from 'vue';
import PolicySlider from '@/components/PolicySlider.vue';
import WorkerClass from '@/components/WorkerClass.vue';
import MiddleClass from '@/components/MiddleClass.vue';
import CapitalistClass from '@/components/CapitalistClass.vue';
import StateClass from '@/components/StateClass.vue';
import SettingsBar from '@/components/SettingsBar.vue';
import TaxMultiplier from '@/components/TaxMultiplier.vue';

const stateClassRef = ref<InstanceType<typeof StateClass> | null>(null);

function settleStateTreasury() {
    stateClassRef.value?.settleStateTreasury();
}
</script>

<template>
    <div>
        <main class="workspace-grid">
            <aside class="policy-column-rail">
                <TaxMultiplier @settle-state-treasury="settleStateTreasury" />
                <PolicySlider policy="fiscal" />
                <PolicySlider policy="labor" />
                <PolicySlider policy="tax" />
                <PolicySlider policy="health" />
                <PolicySlider policy="education" />
            </aside>

            <section class="ledger-workspace" aria-label="Class and State Tax Ledgers">
                <WorkerClass />
                <MiddleClass />
                <CapitalistClass />
                <StateClass ref="stateClassRef" />
            </section>
        </main>

        <SettingsBar />
    </div>
</template>
