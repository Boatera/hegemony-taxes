interface CorporateTaxBracket {
    max: number | null;
    label: string;
    taxes: [number, number, number];
}

const corporateTaxBrackets: ReadonlyArray<CorporateTaxBracket> = [
    { max: 4, label: '≤ 4', taxes: [0, 0, 0] },
    { max: 9, label: '5–9', taxes: [1, 2, 2] },
    { max: 24, label: '10–24', taxes: [5, 5, 4] },
    { max: 49, label: '25–49', taxes: [12, 10, 7] },
    { max: 99, label: '50–99', taxes: [24, 15, 10] },
    { max: 199, label: '100–199', taxes: [40, 30, 20] },
    { max: 299, label: '200–299', taxes: [100, 70, 40] },
    { max: null, label: '300+', taxes: [160, 120, 60] },
];

/**
 * Find the matching corporate tax bracket and tax liability for a taxable income and policy (0=A, 1=B, 2=C).
 */
export function getCorporateTaxDetail(income: number, policy: number): { bracketLabel: string; tax: number } {
    for (const bracket of corporateTaxBrackets) {
        if (bracket.max === null || income <= bracket.max) {
            return {
                bracketLabel: bracket.label,
                tax: bracket.taxes[policy] ?? NaN,
            };
        }
    }
    return { bracketLabel: '', tax: NaN };
}

/**
 * Derive corporate tax liability from net taxable income and taxation policy (0=A, 1=B, 2=C).
 */
export function getCorporateTax(income: number, policy: number): number {
    return getCorporateTaxDetail(income, policy).tax;
}

export interface CapitalistTaxInput {
    revenue: number;
    wages: number;
    foodSold: number;
    foodPrice: number;
    businesses: number;
    taxPolicy: number;
    taxMultiplier: number;
}

/**
 * Compute Capitalist gross income, taxable income, bracket info, and total taxes owed.
 */
export function calculateCapitalistTaxes(input: CapitalistTaxInput) {
    const foodRevenue = input.foodSold * input.foodPrice;
    const grossIncome = input.revenue - input.wages + foodRevenue;
    const employmentTax = input.taxMultiplier * input.businesses;
    const taxableIncome = grossIncome - employmentTax;
    const { bracketLabel, tax: corporateTax } = getCorporateTaxDetail(taxableIncome, input.taxPolicy);

    return {
        foodRevenue,
        grossIncome,
        employmentTax,
        taxableIncome,
        corporateTaxBracket: bracketLabel,
        corporateTax,
        totalTax: employmentTax + corporateTax,
    };
}
