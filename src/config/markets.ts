export interface TaxRule {
    name: string;
    rate: number; // e.g., 0.20 for 20%
    threshold: number; // e.g., 200000
    applyTo: 'net_winnings' | 'gross_payout' | 'stake';
    // 'net_winnings' = (Payout - Stake)
}

export interface Market {
    id: string;
    name: string;
    currency: string;
    taxRules: TaxRule[];
}

export const MARKETS: Market[] = [
    {
        id: 'angola',
        name: 'Angola',
        currency: 'Kz',
        taxRules: [
            {
                name: 'Withholding Tax',
                rate: 0.20,
                threshold: 200000,
                applyTo: 'net_winnings'
            }
        ]
    },
    {
        id: 'zambia',
        name: 'Zambia',
        currency: 'ZK',
        taxRules: [
            {
                name: 'Stake Tax',
                rate: 0.10, // 10% Stake Tax
                threshold: 0,
                applyTo: 'stake'
            },
            {
                name: 'Withholding Tax',
                rate: 0, // 0% WHT
                threshold: 0, // Applied to all net winnings
                applyTo: 'net_winnings'
            }
        ]
    },
    {
        id: 'mozambique',
        name: 'Mozambique',
        currency: 'MT',
        taxRules: [
            {
                name: 'Withholding Tax',
                rate: 0.15, // 15% WHT
                threshold: 0,
                applyTo: 'net_winnings'
            }
        ]
    },
    {
        id: 'malawi',
        name: 'Malawi',
        currency: 'MWK',
        taxRules: [
            {
                name: 'Stake Tax',
                rate: 0, // 0% Stake Tax
                threshold: 0,
                applyTo: 'stake'
            },
            {
                name: 'Withholding Tax',
                rate: 0.15, // 15% WHT
                threshold: 0,
                applyTo: 'net_winnings'
            }
        ]
    },
    {
        id: 'tanzania',
        name: 'Tanzania',
        currency: 'TZS',
        taxRules: [
            {
                name: 'Withholding Tax',
                rate: 0.12, // 12% WHT
                threshold: 0,
                applyTo: 'net_winnings'
            }
        ]
    },
    {
        id: 'kenya',
        name: 'Kenya',
        currency: 'KES',
        taxRules: [
            {
                name: 'Excise Tax',
                rate: 0.20, // Placeholder
                threshold: 0,
                applyTo: 'stake' // Kenya often taxes stake too, but let's stick to simple for now or check requirements later
            },
            {
                name: 'Withholding Tax',
                rate: 0.20,
                threshold: 0,
                applyTo: 'net_winnings'
            }
        ]
    }
];
