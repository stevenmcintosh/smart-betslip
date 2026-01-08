import { Market } from '../config/markets';

export interface CalculationResult {
    totalOdds: number;
    potentialReturn: number; // 1. Potential returns (stake * odds)
    grossWinningsPreBonus: number; // 2. Gross winnings (pre Bonuses and tax)
    bonusAmount: number; // 3. Bonus Amount
    grossWinningsPreTax: number; // 4. GROSS WINNINGS (PRE-TAX)
    taxableAmount: number; // 5. Total taxable amount
    nonTaxableAmount: number; // 6. Net WINNINGS (pre-taxes) - effectively the threshold portion
    taxAmount: number; // 7. Withholding tax (WHT) amount
    totalWinnings: number; // 8. Total Winnings
    finalPayout: number; // 9. Amount to return to customer
    stakeTaxAmount: number;
    effectiveStake: number;
}

// Helper to round up to 3 decimal places
const roundUp = (num: number): number => {
    return Math.ceil(num * 1000) / 1000;
};

// Define Selection interface locally or import it if it's shared
// Since it was used inline before, let's define it here for clarity
export interface Selection {
    id: number;
    odds: number;
}

export const calculateBetslip = (
    stake: number,
    selections: Selection[],
    bonusPercentage: number,
    market: Market,
    customThreshold?: number, // Allow overriding threshold
    customTaxRate?: number, // Allow overriding tax rate
    customStakeTaxRate?: number, // Allow overriding stake tax rate
    whtMode: 'winnings' | 'total_returns' = 'winnings' // WHT calculation mode
): CalculationResult => {
    // 0. Calculate Stake Tax (if any)
    // Default to market rule if not overridden, or 0
    let stakeTaxRate = 0;
    const stakeTaxRule = market.taxRules.find(r => r.applyTo === 'stake');

    if (customStakeTaxRate !== undefined) {
        stakeTaxRate = customStakeTaxRate / 100;
    } else if (stakeTaxRule) {
        stakeTaxRate = stakeTaxRule.rate;
    }

    // Formula: Taxed stake = Entered stake / (1 + rate)
    // User requested "All calculations... rounded up to 3 decimal places"
    // But previously Zambia specific rule was "rounded to 2 decimals".
    // Let's apply the new global rule of 3 decimals rounded up for consistency unless specific instruction overrides.
    // "Taxed stake = Entered stake / 1.10 (rounded to 2 decimals)" -> This was specific.
    // "All calculations should be done on amounts rounded up to 3 decimal places" -> This is the new general rule.
    // I will stick to the new general rule for consistency, but keep an eye on it.
    // Actually, for the stake split, let's use the roundUp function.
    const rawEffectiveStake = stake / (1 + stakeTaxRate);
    const effectiveStake = roundUp(rawEffectiveStake);
    const stakeTaxAmount = roundUp(stake - effectiveStake);

    // 1. Potential returns (Effective Stake X Odds)
    // NOTE: If stake tax applies, the potential return is usually based on the reduced stake.
    const totalOdds = selections.reduce((acc, curr) => acc * curr.odds, 1);

    // User Terminology: "Gross Winnings" = Effective Stake * Odds
    // My Terminology: potentialReturn
    const potentialReturn = roundUp(effectiveStake * totalOdds);

    // 2. Gross winnings (pre Bonuses and tax) (Potential Return - Effective Stake)
    // User Terminology: "Net Winnings" (Profit)
    const grossWinningsPreBonus = roundUp(potentialReturn - effectiveStake);

    // 3. Bonus Amount (based on bonus %)
    const bonusAmount = roundUp(grossWinningsPreBonus * (bonusPercentage / 100));

    // 4. GROSS WINNINGS (PRE-TAX)
    const grossWinningsPreTax = roundUp(grossWinningsPreBonus + bonusAmount);

    // 5. Total taxable amount
    // Use custom threshold if provided, otherwise use market rule
    let threshold = 0;
    let whtTaxRate = 0;

    // Find the WHT rule (assuming one main WHT rule for now)
    const whtRule = market.taxRules.find(r => r.applyTo === 'net_winnings');
    if (whtRule) {
        threshold = customThreshold !== undefined ? customThreshold : whtRule.threshold;
        whtTaxRate = customTaxRate !== undefined ? (customTaxRate / 100) : whtRule.rate;
    } else if (customTaxRate !== undefined) {
        // If no rule exists but user sets a custom rate, assume threshold is 0 unless specified
        threshold = customThreshold !== undefined ? customThreshold : 0;
        whtTaxRate = customTaxRate / 100;
    }

    // Calculate taxable amount based on WHT mode
    let taxableAmount: number;
    if (whtMode === 'total_returns') {
        // WHT on total returns (winnings + stake)
        const totalReturns = roundUp(grossWinningsPreTax + effectiveStake);
        taxableAmount = Math.max(0, roundUp(totalReturns - threshold));
    } else {
        // WHT on winnings only (default)
        taxableAmount = Math.max(0, roundUp(grossWinningsPreTax - threshold));
    }

    // 6. Net WINNINGS (pre-taxes) (GROSS WINNINGS - Total taxable amount)
    // This represents the portion of winnings that is NOT taxable (i.e. the threshold amount or the total if below threshold)
    const nonTaxableAmount = roundUp(grossWinningsPreTax - taxableAmount);

    // 7. Withholding tax (WHT) amount
    const taxAmount = roundUp(taxableAmount * whtTaxRate);

    // 8. Total Winnings (Net WINNINGS - WHT)
    const totalWinnings = roundUp(grossWinningsPreTax - taxAmount);

    // 9. Amount to return to customer (Total Winnings + stake)
    // NOTE: Usually we return the Total Winnings + Effective Stake? Or Original Stake?
    // If stake tax was deducted, we only return the effective stake part that was part of the bet?
    // Actually, in fixed odds, "Returns" = Stake + Winnings.
    // If effective stake was 80, and winnings 800. Total Return = 880?
    // Let's assume standard: Final Payout = Total Winnings + Effective Stake.
    const finalPayout = roundUp(totalWinnings + effectiveStake);

    return {
        totalOdds,
        potentialReturn,
        grossWinningsPreBonus,
        bonusAmount,
        grossWinningsPreTax,
        taxableAmount,
        nonTaxableAmount,
        taxAmount,
        totalWinnings,
        finalPayout,
        // Add new fields for UI
        stakeTaxAmount,
        effectiveStake
    };
};