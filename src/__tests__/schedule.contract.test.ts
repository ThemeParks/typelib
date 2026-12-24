import { describe, it, expect } from 'vitest';
import { getTypeSchema } from '../type_register.js';
import type { ScheduleEntry, SchedulePriceObject } from '../types/schedule.types.js';
import { SchedulePriceTypeEnum } from '../types/schedule.types.js';
import '../types/index.js';

// Contract tests for `purchases` on a schedule entry.
//
// The API has served `schedule[].purchases` for a long time while the shipped
// ScheduleEntry had no such field, so a park could only publish a price by
// casting. The names here must stay the ones the public API serves.

const hours = {
    date: '2026-07-14',
    type: 'OPERATING',
    openingTime: '2026-07-14T10:00:00+02:00',
    closingTime: '2026-07-14T18:00:00+02:00',
} as const;

const pass: SchedulePriceObject = {
    type: 'PACKAGE',
    id: 'express_all_rides',
    name: 'Express Pass: All Rides',
    price: { amount: 8000, currency: 'EUR' },
    available: true,
};

describe('ScheduleEntry purchases types', () => {
    it('accepts an entry with purchases, and one without', () => {
        const sold: ScheduleEntry = { ...hours, purchases: [pass] };
        const plain: ScheduleEntry = { ...hours };

        expect(sold.purchases?.[0].price.amount).toBe(8000);
        expect(plain.purchases).toBeUndefined();
    });

    it('accepts an unknown price as an explicit null, and leaves available optional', () => {
        const unknown: SchedulePriceObject = {
            type: 'ATTRACTION', id: 'a', name: 'A', price: { amount: null, currency: 'JPY' },
        };

        expect(unknown.price.amount).toBeNull();
    });

    it('refuses a purchase without a price, and a type the API does not have', () => {
        // @ts-expect-error price is required
        const noPrice: SchedulePriceObject = { type: 'PACKAGE', id: 'a', name: 'A' };
        // @ts-expect-error BUNDLE is not a SchedulePriceType
        const badType: SchedulePriceObject = { ...pass, type: 'BUNDLE' };

        expect(noPrice).toBeDefined();
        expect(badType).toBeDefined();
    });
});

describe('ScheduleEntry purchases runtime schema', () => {
    it('publishes purchases as an optional array of SchedulePriceObject', () => {
        const entry = getTypeSchema('ScheduleEntry');

        expect(entry.properties.purchases.type).toBe('array');
        expect(entry.properties.purchases.items.$ref).toBe('#/properties/SchedulePriceObject');
        expect(entry.required).toEqual(['date', 'type', 'openingTime', 'closingTime']);
    });

    it('has the field names and types the public API serves', () => {
        const price = getTypeSchema('SchedulePriceObject');

        expect(Object.keys(price.properties).sort()).toEqual(['available', 'id', 'name', 'price', 'type']);
        expect(price.required).toEqual(['type', 'id', 'name', 'price']);
        expect(price.properties.price.$ref).toBe('#/properties/PriceData');
        expect(getTypeSchema('SchedulePriceType').enum).toEqual(['ADMISSION', 'PACKAGE', 'ATTRACTION']);
        expect(Object.values(SchedulePriceTypeEnum)).toEqual(['ADMISSION', 'PACKAGE', 'ATTRACTION']);
    });
});
