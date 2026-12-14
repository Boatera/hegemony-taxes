import { describe, expect, it } from 'vitest';
import { calculateStateImf } from './stateImf';

describe('calculateStateImf', () => {
    it('avoids IMF under Fiscal A/B when existing loans can be repaid to 1 at 55 per loan', () => {
        const result = calculateStateImf({
            treasury: 40,
            wages: 20,
            coverNeedsIncome: 35,
            existingLoanMoney: 100,
            fiscalPolicy: 1,
        });

        // 40 - 20 = 20 after wages, then + 35 cover needs = 55 cash -> repays 1 loan for 55 -> 1 loan left (< 2)
        expect(result.netTreasury).toBe(20);
        expect(result.cashAfterWages).toBe(55);
        expect(result.loansRepaid).toBe(1);
        expect(result.repaymentCost).toBe(55);
        expect(result.totalLoans).toBe(1);
        expect(result.treasuryAfterWages).toBe(0);
        expect(result.imfAlertTriggered).toBe(false);
    });

    it('triggers IMF under Fiscal A/B when cash is below 55 per loan needed to reach 1 loan', () => {
        const result = calculateStateImf({
            treasury: 54,
            wages: 0,
            coverNeedsIncome: 0,
            existingLoanMoney: 100,
            fiscalPolicy: 0,
        });

        expect(result.loansRepaid).toBe(0);
        expect(result.totalLoans).toBe(2);
        expect(result.treasuryAfterWages).toBe(54);
        expect(result.imfAlertTriggered).toBe(true);
    });

    it('requires repaying all loans to 0 under Fiscal C to avoid IMF', () => {
        const paidAll = calculateStateImf({
            treasury: 100,
            wages: 10,
            coverNeedsIncome: 20,
            existingLoanMoney: 100,
            fiscalPolicy: 2,
        });

        expect(paidAll.netTreasury).toBe(90);
        expect(paidAll.cashAfterWages).toBe(110);
        expect(paidAll.loansRepaid).toBe(2);
        expect(paidAll.totalLoans).toBe(0);
        expect(paidAll.treasuryAfterWages).toBe(0);
        expect(paidAll.imfAlertTriggered).toBe(false);

        const shortCash = calculateStateImf({
            treasury: 109,
            wages: 0,
            coverNeedsIncome: 0,
            existingLoanMoney: 100,
            fiscalPolicy: 2,
        });

        expect(shortCash.loansRepaid).toBe(0);
        expect(shortCash.totalLoans).toBe(2);
        expect(shortCash.imfAlertTriggered).toBe(true);
    });

    it('does not force loan repayment when existing loans are already below the IMF threshold', () => {
        const result = calculateStateImf({
            treasury: 150,
            wages: 0,
            coverNeedsIncome: 0,
            existingLoanMoney: 50,
            fiscalPolicy: 1,
        });

        expect(result.loansRepaid).toBe(0);
        expect(result.totalLoans).toBe(1);
        expect(result.treasuryAfterWages).toBe(150);
        expect(result.imfAlertTriggered).toBe(false);
    });

    it('borrows 50 per needed loan on deficit and triggers IMF if threshold is reached', () => {
        const result = calculateStateImf({
            treasury: 0,
            wages: 60,
            coverNeedsIncome: 0,
            existingLoanMoney: 0,
            fiscalPolicy: 0,
        });

        expect(result.deficit).toBe(60);
        expect(result.neededLoans).toBe(2);
        expect(result.totalLoans).toBe(2);
        expect(result.treasuryAfterWages).toBe(40);
        expect(result.imfAlertTriggered).toBe(true);
    });

    it('requires taking mandatory loans when treasury is below wages even if cover needs income covers the shortfall', () => {
        const result = calculateStateImf({
            treasury: 20,
            wages: 40,
            coverNeedsIncome: 30,
            existingLoanMoney: 0,
            fiscalPolicy: 1,
        });

        expect(result.netTreasury).toBe(-20);
        expect(result.deficit).toBe(20);
        expect(result.neededLoans).toBe(1);
        expect(result.cashAfterWages).toBe(60);
        expect(result.loansRepaid).toBe(0);
        expect(result.totalLoans).toBe(1);
        expect(result.treasuryAfterWages).toBe(60);
        expect(result.imfAlertTriggered).toBe(false);
    });

    it('allows cover needs income received after wages to repay loans at IMF check', () => {
        const repaid = calculateStateImf({
            treasury: 10,
            wages: 40,
            coverNeedsIncome: 40,
            existingLoanMoney: 50,
            fiscalPolicy: 0,
        });

        // 10 - 40 = -30 -> borrows 1 loan (+50) -> 20 + 40 cover needs = 60 -> repays 1 loan (55) -> 1 loan left
        expect(repaid.neededLoans).toBe(1);
        expect(repaid.cashAfterWages).toBe(60);
        expect(repaid.loansRepaid).toBe(1);
        expect(repaid.totalLoans).toBe(1);
        expect(repaid.treasuryAfterWages).toBe(5);
        expect(repaid.imfAlertTriggered).toBe(false);

        const shortUnderFiscalC = calculateStateImf({
            treasury: 0,
            wages: 50,
            coverNeedsIncome: 50,
            existingLoanMoney: 0,
            fiscalPolicy: 2,
        });

        // 0 - 50 = -50 -> borrows 1 loan (+50) -> 0 + 50 cover needs = 50 (< 55 to repay under Fiscal C)
        expect(shortUnderFiscalC.neededLoans).toBe(1);
        expect(shortUnderFiscalC.cashAfterWages).toBe(50);
        expect(shortUnderFiscalC.loansRepaid).toBe(0);
        expect(shortUnderFiscalC.totalLoans).toBe(1);
        expect(shortUnderFiscalC.imfAlertTriggered).toBe(true);
    });
});
