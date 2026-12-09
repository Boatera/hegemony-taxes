import { describe, expect, it } from 'vitest';
import { calculateCapitalistTaxes, getCorporateTax } from './corporateTax';

describe('getCorporateTax', () => {
    it('returns 0 when taxable income is 4 or below across all tax policies', () => {
        expect(getCorporateTax(0, 0)).toBe(0);
        expect(getCorporateTax(4, 1)).toBe(0);
        expect(getCorporateTax(-20, 2)).toBe(0);
    });

    it('matches the Hegemony corporate tax brackets for policies A, B, and C', () => {
        expect(getCorporateTax(9, 0)).toBe(1);
        expect(getCorporateTax(9, 1)).toBe(2);
        expect(getCorporateTax(24, 2)).toBe(4);
        expect(getCorporateTax(49, 0)).toBe(12);
        expect(getCorporateTax(99, 1)).toBe(15);
        expect(getCorporateTax(199, 2)).toBe(20);
        expect(getCorporateTax(299, 0)).toBe(100);
        expect(getCorporateTax(500, 1)).toBe(120);
        expect(getCorporateTax(500, 2)).toBe(60);
    });
});

describe('calculateCapitalistTaxes', () => {
    it('multiplies foodSold by foodPrice and adds it to grossIncome before corporate tax', () => {
        const result = calculateCapitalistTaxes({
            revenue: 100,
            wages: 30,
            foodSold: 3,
            foodPrice: 12,
            businesses: 2,
            taxPolicy: 0,
            taxMultiplier: 5,
        });

        expect(result.foodRevenue).toBe(36);
        expect(result.grossIncome).toBe(106);
        expect(result.employmentTax).toBe(10);
        expect(result.taxableIncome).toBe(96);
        expect(result.corporateTaxBracket).toBe('50–99');
        expect(result.corporateTax).toBe(24);
        expect(result.totalTax).toBe(34);
    });

    it('reports edge brackets cleanly for <= 4 and 300+', () => {
        const low = calculateCapitalistTaxes({
            revenue: 10,
            wages: 6,
            foodSold: 0,
            foodPrice: 9,
            businesses: 0,
            taxPolicy: 1,
            taxMultiplier: 4,
        });
        expect(low.taxableIncome).toBe(4);
        expect(low.corporateTaxBracket).toBe('≤ 4');
        expect(low.corporateTax).toBe(0);

        const high = calculateCapitalistTaxes({
            revenue: 400,
            wages: 50,
            foodSold: 0,
            foodPrice: 9,
            businesses: 2,
            taxPolicy: 2,
            taxMultiplier: 5,
        });
        expect(high.taxableIncome).toBe(340);
        expect(high.corporateTaxBracket).toBe('300+');
        expect(high.corporateTax).toBe(60);
    });
});
