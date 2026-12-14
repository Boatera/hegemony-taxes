export interface StateImfInput {
    treasury: number;
    wages: number;
    coverNeedsIncome: number;
    existingLoanMoney: number;
    fiscalPolicy: number;
}

export interface StateImfResult {
    netTreasury: number;
    deficit: number;
    neededLoans: number;
    cashAfterWages: number;
    loansBeforeRepayment: number;
    imfThreshold: number;
    loansNeededToRepay: number;
    repaymentCostNeeded: number;
    loansRepaid: number;
    repaymentCost: number;
    totalLoans: number;
    treasuryAfterWages: number;
    imfAlertTriggered: boolean;
}

const LOAN_PRINCIPAL = 50;
const LOAN_REPAYMENT_COST = 55;

/**
 * Evaluate State cash flow, emergency borrowing (wages paid before Cover Needs income),
 * loan repayment (55 per loan) to stay under the fiscal policy's IMF loan threshold,
 * and whether IMF triggers.
 */
export function calculateStateImf(input: StateImfInput): StateImfResult {
    const netTreasury = input.treasury - input.wages;
    const deficit = netTreasury < 0 ? Math.abs(netTreasury) : 0;
    const neededLoans = deficit > 0 ? Math.ceil(deficit / LOAN_PRINCIPAL) : 0;
    const cashAfterWages = netTreasury + neededLoans * LOAN_PRINCIPAL + input.coverNeedsIncome;
    const existingLoans = Math.floor(Math.max(0, input.existingLoanMoney) / LOAN_PRINCIPAL);
    const loansBeforeRepayment = existingLoans + neededLoans;

    const imfThreshold = input.fiscalPolicy === 2 ? 1 : 2;
    const maxSafeLoans = imfThreshold - 1;
    const loansNeededToRepay = Math.max(0, loansBeforeRepayment - maxSafeLoans);
    const repaymentCostNeeded = loansNeededToRepay * LOAN_REPAYMENT_COST;

    const canRepayToSafeLimit = loansNeededToRepay > 0 && cashAfterWages >= repaymentCostNeeded;
    const loansRepaid = canRepayToSafeLimit ? loansNeededToRepay : 0;
    const repaymentCost = loansRepaid * LOAN_REPAYMENT_COST;

    const totalLoans = loansBeforeRepayment - loansRepaid;
    const treasuryAfterWages = cashAfterWages - repaymentCost;
    const imfAlertTriggered = totalLoans >= imfThreshold;

    return {
        netTreasury,
        deficit,
        neededLoans,
        cashAfterWages,
        loansBeforeRepayment,
        imfThreshold,
        loansNeededToRepay,
        repaymentCostNeeded,
        loansRepaid,
        repaymentCost,
        totalLoans,
        treasuryAfterWages,
        imfAlertTriggered,
    };
}
