import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { usePolicyStore } from './policies';
import { DEFAULT_IMF_POLICIES, useSettingsStore } from './settings';

function createMemoryStorage() {
    const store = new Map<string, string>();
    return {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, String(value)),
        removeItem: (key: string) => store.delete(key),
        clear: () => store.clear(),
        key: (index: number) => Array.from(store.keys())[index] ?? null,
        get length() {
            return store.size;
        },
    };
}

describe('IMF policy settings', () => {
    beforeEach(() => {
        vi.stubGlobal('localStorage', createMemoryStorage());
        setActivePinia(createPinia());
    });

    it('defaults IMF policies to 1C, 2C, 3A, 4B, 5C', () => {
        const settings = useSettingsStore();
        expect(settings.isDefaultImfPolicies).toBe(true);
        expect(settings.imfPolicies).toEqual({
            fiscal: 2,
            labor: 2,
            tax: 0,
            health: 1,
            education: 2,
        });
    });

    it('applies configured IMF policies when activating IMF mode and resets settings to defaults', () => {
        const settings = useSettingsStore();
        const policies = usePolicyStore();

        settings.imfPolicies = {
            fiscal: 1,
            labor: 0,
            tax: 2,
            health: 0,
            education: 2,
        };
        expect(settings.isDefaultImfPolicies).toBe(false);

        policies.$imf(true, settings.imfPolicies);
        expect(policies.fiscal).toBe(1);
        expect(policies.labor).toBe(0);
        expect(policies.tax).toBe(2);
        expect(policies.health).toBe(0);
        expect(policies.education).toBe(2);

        settings.$reset();
        expect(settings.isDefaultImfPolicies).toBe(true);
        expect(settings.imfPolicies).toEqual(DEFAULT_IMF_POLICIES);
    });
});
