import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MARKETS, Market } from '../config/markets'
import { calculateBetslip, CalculationResult } from '../utils/calculationUtils'
import html2canvas from 'html2canvas'
import { saveAs } from 'file-saver'

interface Selection {
    id: number
    odds: number
}

const BetslipCalculator = () => {
    const [selectedMarket, setSelectedMarket] = useState<Market>(MARKETS[0])
    const [stake, setStake] = useState<number>(100) // Default to 100
    const [selections, setSelections] = useState<Selection[]>([{ id: 1, odds: 2.5 }]) // Default odds 2.5
    const [bonusPercentage, setBonusPercentage] = useState<number>(5) // Default to 5%
    const [showSettings, setShowSettings] = useState<boolean>(false)
    const [expandedBreakdown, setExpandedBreakdown] = useState<boolean>(false)
    const [customThreshold, setCustomThreshold] = useState<number | undefined>(undefined)
    const [customTaxRate, setCustomTaxRate] = useState<number | undefined>(undefined)
    const [customStakeTaxRate, setCustomStakeTaxRate] = useState<number | undefined>(undefined)
    const [showNotes, setShowNotes] = useState<boolean>(false)
    const [whtMode, setWhtMode] = useState<'winnings' | 'total_returns'>('winnings')

    const [result, setResult] = useState<CalculationResult | null>(null)
    const breakdownRef = React.useRef<HTMLDivElement>(null)

    // Set WHT mode based on selected market
    useEffect(() => {
        // Malawi uses 'total_returns' by default, all others use 'winnings'
        setWhtMode(selectedMarket.id === 'malawi' ? 'total_returns' : 'winnings')
    }, [selectedMarket])

    useEffect(() => {
        const calcResult = calculateBetslip(stake, selections, bonusPercentage, selectedMarket, customThreshold, customTaxRate, customStakeTaxRate, whtMode)
        setResult(calcResult)
    }, [stake, selections, bonusPercentage, selectedMarket, customThreshold, customTaxRate, customStakeTaxRate, whtMode])

    const addSelection = () => {
        setSelections([...selections, { id: Date.now(), odds: 2.5 }])
    }

    const removeSelection = (id: number) => {
        if (selections.length > 1) {
            setSelections(selections.filter(s => s.id !== id))
        }
    }

    const updateOdds = (id: number, value: number) => {
        setSelections(selections.map(s => s.id === id ? { ...s, odds: value } : s))
    }

    const formatCurrency = (amount: number) => {
        return amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
            <Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                &larr; Back to Tools
            </Link>

            {/* Notes Modal */}
            {showNotes && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }} onClick={() => setShowNotes(false)}>
                    <div style={{
                        background: '#1f2937',
                        padding: '2rem',
                        borderRadius: '12px',
                        maxWidth: '500px',
                        width: '90%',
                        border: '1px solid var(--glass-border)',
                        position: 'relative'
                    }} onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setShowNotes(false)}
                            style={{
                                position: 'absolute',
                                top: '1rem',
                                right: '1rem',
                                background: 'none',
                                border: 'none',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                fontSize: '1.5rem'
                            }}
                        >
                            &times;
                        </button>

                        <h2 style={{ marginTop: 0, marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>Betslip Notes</h2>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>Global Rules</h3>
                            <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', margin: 0 }}>
                                <li>Calculations are based on rounding up to 3 decimal places.</li>
                            </ul>
                        </div>

                        <div>
                            <h3 style={{ fontSize: '1rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>{selectedMarket.name} Rules</h3>
                            <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', margin: 0 }}>
                                <li>
                                    <strong>Stake Tax</strong>: {((selectedMarket.taxRules.find(r => r.applyTo === 'stake')?.rate ?? 0) * 100).toFixed(0)}%
                                    {selectedMarket.taxRules.find(r => r.applyTo === 'stake')?.threshold ? ` on amounts > ${formatCurrency(selectedMarket.taxRules.find(r => r.applyTo === 'stake')?.threshold ?? 0)}` : ''}
                                </li>
                                <li>
                                    <strong>Withholding Tax</strong>: {((selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.rate ?? 0) * 100).toFixed(0)}%
                                    {selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.threshold ? ` on Winnings > ${formatCurrency(selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.threshold ?? 0)}` : ' on Winnings'}
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            <div className="glass-panel" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <h1 style={{ margin: 0 }}>Betslip Calculator</h1>
                    </div>

                    {/* Market Selector */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <label style={{ color: 'var(--text-secondary)' }}>Market:</label>
                        <select
                            value={selectedMarket.id}
                            onChange={(e) => {
                                const market = MARKETS.find(m => m.id === e.target.value)
                                if (market) {
                                    setSelectedMarket(market)
                                    setCustomThreshold(undefined)
                                    setCustomTaxRate(undefined)
                                    setCustomStakeTaxRate(undefined)
                                }
                            }}
                            style={{
                                padding: '8px 12px',
                                borderRadius: '8px',
                                border: '1px solid var(--glass-border)',
                                background: 'rgba(0,0,0,0.2)',
                                color: 'white',
                                fontSize: '1rem',
                                cursor: 'pointer'
                            }}
                        >
                            {MARKETS.map(market => (
                                <option key={market.id} value={market.id}>{market.name} ({market.currency})</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                    {/* Left Column: Inputs */}
                    <div>
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Stake Amount ({selectedMarket.currency})</label>
                            <input
                                type="text"
                                value={stake === 0 ? '' : stake.toLocaleString()}
                                onChange={(e) => {
                                    // Remove commas and non-numeric characters
                                    const rawValue = e.target.value.replace(/,/g, '').replace(/\D/g, '');
                                    // Parse as integer
                                    const numValue = rawValue === '' ? 0 : parseInt(rawValue, 10);
                                    setStake(numValue);
                                }}
                                placeholder="0"
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--glass-border)',
                                    background: 'rgba(0,0,0,0.2)',
                                    color: 'white',
                                    fontSize: '1.25rem'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Multi Bet Bonus (%)</label>
                            <input
                                type="number"
                                value={bonusPercentage}
                                onChange={(e) => setBonusPercentage(parseFloat(e.target.value) || 0)}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--glass-border)',
                                    background: 'rgba(0,0,0,0.2)',
                                    color: 'white',
                                    fontSize: '1.25rem'
                                }}
                            />
                        </div>

                        <h3 style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            Selections
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
                                Total Odds: <strong style={{ color: 'white' }}>{result?.totalOdds.toFixed(2)}</strong>
                            </span>
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                            {selections.map((selection, index) => (
                                <div key={selection.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                                    <span style={{ color: 'var(--text-secondary)', width: '30px' }}>#{index + 1}</span>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Odds</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={selection.odds}
                                            onChange={(e) => updateOdds(selection.id, parseFloat(e.target.value) || 1)}
                                            style={{
                                                padding: '8px',
                                                borderRadius: '4px',
                                                border: '1px solid var(--glass-border)',
                                                background: 'rgba(0,0,0,0.2)',
                                                color: 'white',
                                                width: '100%'
                                            }}
                                        />
                                    </div>
                                    <button
                                        onClick={() => removeSelection(selection.id)}
                                        style={{
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            border: '1px solid rgba(239, 68, 68, 0.2)',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            padding: '8px',
                                            borderRadius: '4px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                        title="Remove selection"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={addSelection}
                            className="btn-primary"
                            style={{ marginTop: '1rem', width: '100%', background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)' }}
                        >
                            + Add Selection
                        </button>
                    </div>

                    {/* Right Column: Breakdown */}
                    <div>
                        <div
                            ref={breakdownRef}
                            style={{
                                background: 'rgba(0,0,0,0.3)',
                                borderRadius: '12px',
                                padding: '2rem',
                                border: '1px solid var(--glass-border)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Breakdown</h2>
                                    <button
                                        onClick={() => setShowNotes(true)}
                                        style={{
                                            background: 'rgba(255,255,255,0.1)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '50%',
                                            width: '20px',
                                            height: '20px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'var(--text-secondary)',
                                            cursor: 'pointer',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold'
                                        }}
                                        title="View Calculation Notes"
                                    >
                                        i
                                    </button>
                                </div>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <label
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}
                                        title="Show all tax details, including those with 0 value."
                                    >
                                        <input
                                            type="checkbox"
                                            checked={expandedBreakdown}
                                            onChange={(e) => setExpandedBreakdown(e.target.checked)}
                                        />
                                        Expanded
                                    </label>
                                    <button
                                        onClick={() => setShowSettings(!showSettings)}
                                        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', textDecoration: 'underline' }}
                                    >
                                        {showSettings ? 'Hide Tax Settings' : 'Tax Settings'}
                                    </button>
                                </div>
                            </div>

                            {showSettings && (
                                <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                Stake Tax %
                                            </label>
                                            <input
                                                type="number"
                                                value={customStakeTaxRate !== undefined ? customStakeTaxRate : (selectedMarket.taxRules.find(r => r.applyTo === 'stake')?.rate ?? 0) * 100}
                                                onChange={(e) => setCustomStakeTaxRate(e.target.value ? parseFloat(e.target.value) : undefined)}
                                                style={{
                                                    width: '100%',
                                                    padding: '8px',
                                                    borderRadius: '4px',
                                                    border: '1px solid var(--glass-border)',
                                                    background: 'rgba(0,0,0,0.2)',
                                                    color: 'white'
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                                WHT Tax %
                                            </label>
                                            <input
                                                type="number"
                                                value={customTaxRate !== undefined ? customTaxRate : (selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.rate ?? 0) * 100}
                                                onChange={(e) => setCustomTaxRate(e.target.value ? parseFloat(e.target.value) : undefined)}
                                                style={{
                                                    width: '100%',
                                                    padding: '8px',
                                                    borderRadius: '4px',
                                                    border: '1px solid var(--glass-border)',
                                                    background: 'rgba(0,0,0,0.2)',
                                                    color: 'white'
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            WHT Threshold ({selectedMarket.currency})
                                        </label>
                                        <input
                                            type="number"
                                            value={customThreshold ?? ''}
                                            placeholder={selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.threshold.toString() || '0'}
                                            onChange={(e) => setCustomThreshold(e.target.value ? parseFloat(e.target.value) : undefined)}
                                            style={{
                                                width: '100%',
                                                padding: '8px',
                                                borderRadius: '4px',
                                                border: '1px solid var(--glass-border)',
                                                background: 'rgba(0,0,0,0.2)',
                                                color: 'white'
                                            }}
                                        />
                                    </div>
                                    <div style={{ marginTop: '1rem' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                checked={whtMode === 'total_returns'}
                                                onChange={(e) => setWhtMode(e.target.checked ? 'total_returns' : 'winnings')}
                                            />
                                            Apply WHT on Total Returns (includes stake)
                                        </label>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem', marginLeft: '1.5rem' }}>
                                            When enabled, WHT is calculated on <strong>gross returns</strong> (total payout including stake) instead of <strong>net winnings</strong> (profit only).
                                        </div>
                                    </div>
                                </div>
                            )}

                            {result && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {/* Stake Breakdown */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                                        <span>Entered Stake</span>
                                        <span>{formatCurrency(stake)}</span>
                                    </div>

                                    {(result.stakeTaxAmount > 0 || expandedBreakdown) && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ef4444' }}>
                                            <span>Stake Tax ({customStakeTaxRate ?? (selectedMarket.taxRules.find(r => r.applyTo === 'stake')?.rate ?? 0) * 100}%)</span>
                                            <span>-{formatCurrency(result.stakeTaxAmount)}</span>
                                        </div>
                                    )}

                                    {(result.stakeTaxAmount > 0 || expandedBreakdown) && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                            <span>Total Stake (Effective)</span>
                                            <span>{formatCurrency(result.effectiveStake)}</span>
                                        </div>
                                    )}

                                    <div style={{ height: '1px', background: 'var(--glass-border)', margin: '0.25rem 0' }}></div>

                                    {/* 1. Potential returns */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                                        <span>A. Total Odds</span>
                                        <span>{result.totalOdds.toFixed(2)}</span>
                                    </div>

                                    {/* 2. Gross Winnings (Payout from Odds) */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                        <span>B. Gross Winnings <span style={{ fontSize: '0.85em' }}>(Effective Stake × Odds)</span></span>
                                        <span>{formatCurrency(result.potentialReturn)}</span>
                                    </div>

                                    {/* 3. Net Winnings (Profit) */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                                        <span>C. Net Winnings <span style={{ fontSize: '0.85em' }}>(Profit)</span></span>
                                        <span>{formatCurrency(result.grossWinningsPreBonus)}</span>
                                    </div>

                                    {/* 4. Bonus Amount */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                                        <span>D. Multi Bet Bonus <span style={{ fontSize: '0.85em' }}>({bonusPercentage}%)</span></span>
                                        <span style={{ color: '#4ade80' }}>+{formatCurrency(result.bonusAmount)}</span>
                                    </div>

                                    <div style={{ height: '1px', background: 'var(--glass-border)', margin: '0.25rem 0' }}></div>

                                    {/* 5. GROSS WINNINGS (PRE-TAX) */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                        <span>E. Total Gross Winnings <span style={{ fontSize: '0.85em' }}>(Pre-Tax)</span></span>
                                        <span>{formatCurrency(result.grossWinningsPreTax)}</span>
                                    </div>

                                    {/* 6. Total taxable amount - HIGHLIGHTED */}
                                    {/* 6. Total taxable amount - HIGHLIGHTED */}
                                    {(result.taxAmount > 0 || expandedBreakdown) && (
                                        <>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                background: 'rgba(255, 255, 0, 0.15)', // Yellowish highlight
                                                padding: '0.75rem',
                                                borderRadius: '6px',
                                                marginTop: '0.5rem',
                                                border: '1px solid rgba(255, 255, 0, 0.3)'
                                            }}>
                                                <span style={{ fontWeight: 'bold', color: '#fef08a' }}>F. Taxable Amount</span>
                                                <span style={{ fontWeight: 'bold', color: '#fef08a' }}>{formatCurrency(result.taxableAmount)}</span>
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'right', marginTop: '-0.5rem', marginBottom: '0.5rem' }}>
                                                (Gross Winnings - Threshold)
                                            </div>
                                        </>
                                    )}

                                    {/* 7. WHT Amount */}
                                    {/* 7. WHT Amount */}
                                    {(result.taxAmount > 0 || expandedBreakdown) && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ef4444' }}>
                                            <span>
                                                G. Withholding Tax ({customTaxRate ?? (selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.rate ?? 0) * 100}%) {whtMode === 'total_returns' ? '(on Total Returns)' : '(on Winnings)'}
                                                {(customThreshold ?? selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.threshold ?? 0) > 0 &&
                                                    ` (WHT on > ${formatCurrency(customThreshold ?? selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.threshold ?? 0)})`
                                                }
                                            </span>
                                            <span>-{formatCurrency(result.taxAmount)}</span>
                                        </div>
                                    )}

                                    <div style={{ height: '1px', background: 'var(--glass-border)', margin: '0.25rem 0' }}></div>

                                    {/* 8. Possible Winnings */}
                                    <div style={{
                                        marginTop: '1rem',
                                        paddingTop: '1rem',
                                        borderTop: '1px solid var(--glass-border)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>H. Possible Winnings <span style={{ fontSize: '0.85em' }}>(Payout)</span></span>
                                        <span style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                                            {formatCurrency(result.finalPayout)}
                                        </span>
                                    </div>

                                    <div style={{ textAlign: 'right', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                        {selectedMarket.currency}
                                    </div>

                                    <button
                                        onClick={async () => {
                                            if (!result || !breakdownRef.current) return;

                                            const stakeTaxRate = (customStakeTaxRate ?? (selectedMarket.taxRules.find(r => r.applyTo === 'stake')?.rate ?? 0) * 100);
                                            const whtRate = (customTaxRate ?? (selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.rate ?? 0) * 100);
                                            const whtThreshold = (customThreshold ?? selectedMarket.taxRules.find(r => r.applyTo === 'net_winnings')?.threshold ?? 0);

                                            // 1. Capture Screenshot
                                            const canvas = await html2canvas(breakdownRef.current, {
                                                backgroundColor: '#1f2937', // Match dark theme background
                                                scale: 2 // High res
                                            });
                                            const imgData = canvas.toDataURL('image/png');

                                            // 2. Generate HTML Content
                                            const dateStr = new Date().toISOString().split('T')[0];
                                            const timestamp = new Date().toLocaleString();

                                            const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Betslip Breakdown - ${selectedMarket.name}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; background: #f3f4f6; color: #1f2937; }
        .container { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        h1 { margin-top: 0; color: #111827; }
        .meta { color: #6b7280; font-size: 0.875rem; margin-bottom: 2rem; }
        .screenshot { width: 100%; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 2rem; }
        .breakdown { border-top: 1px solid #e5e7eb; padding-top: 2rem; }
        .step { margin-bottom: 1.5rem; }
        .step-title { font-weight: bold; font-size: 1.1rem; margin-bottom: 0.5rem; color: #374151; }
        .step-detail { font-family: monospace; background: #f9fafb; padding: 0.75rem; border-radius: 6px; font-size: 0.9rem; line-height: 1.5; }
        .highlight { color: #ef4444; font-weight: bold; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Betslip Breakdown - ${selectedMarket.name}</h1>
        <div class="meta">Generated on ${timestamp}</div>

        <img src="${imgData}" alt="Betslip Screenshot" class="screenshot" />

        <div class="breakdown">
            <h2>Detailed Calculation Explanation</h2>

            <div class="step">
                <div class="step-title">1. STAKE TAX</div>
                <div class="step-detail">
                    Rate: ${stakeTaxRate}%<br>
                    Formula: Entered Stake / (1 + Rate)<br>
                    Calculation: ${formatCurrency(stake)} / ${1 + stakeTaxRate / 100}<br>
                    Effective Stake: ${formatCurrency(result.effectiveStake)}<br>
                    Tax Amount: <span class="highlight">${formatCurrency(result.stakeTaxAmount)}</span>
                </div>
            </div>

            <div class="step">
                <div class="step-title">A. TOTAL ODDS</div>
                <div class="step-detail">
                    Value: ${result.totalOdds.toFixed(2)}
                </div>
            </div>

            <div class="step">
                <div class="step-title">B. GROSS WINNINGS (FROM ODDS)</div>
                <div class="step-detail">
                    Formula: Effective Stake * Total Odds<br>
                    Calculation: ${formatCurrency(result.effectiveStake)} * ${result.totalOdds.toFixed(2)}<br>
                    Value: ${formatCurrency(result.potentialReturn)}
                </div>
            </div>

            <div class="step">
                <div class="step-title">C. NET WINNINGS (PROFIT)</div>
                <div class="step-detail">
                    Formula: Gross Winnings - Effective Stake<br>
                    Calculation: ${formatCurrency(result.potentialReturn)} - ${formatCurrency(result.effectiveStake)}<br>
                    Value: ${formatCurrency(result.grossWinningsPreBonus)}
                </div>
            </div>

            <div class="step">
                <div class="step-title">D. BONUS AMOUNT</div>
                <div class="step-detail">
                    Rate: ${bonusPercentage}%<br>
                    Formula: Net Winnings * Bonus %<br>
                    Calculation: ${formatCurrency(result.grossWinningsPreBonus)} * ${bonusPercentage / 100}<br>
                    Value: ${formatCurrency(result.bonusAmount)}
                </div>
            </div>

            <div class="step">
                <div class="step-title">E. TOTAL GROSS WINNINGS (PRE-TAX)</div>
                <div class="step-detail">
                    Formula: Net Winnings + Bonus<br>
                    Calculation: ${formatCurrency(result.grossWinningsPreBonus)} + ${formatCurrency(result.bonusAmount)}<br>
                    Value: ${formatCurrency(result.grossWinningsPreTax)}
                </div>
            </div>

            <div class="step">
                <div class="step-title">F. TAXABLE AMOUNT</div>
                <div class="step-detail">
                    Mode: ${whtMode === 'total_returns' ? 'Total Returns (Winnings + Stake)' : 'Winnings Only'}<br>
                    Threshold: ${formatCurrency(whtThreshold)}<br>
                    ${whtMode === 'total_returns'
                                                    ? `Formula: Max(0, (Total Gross Winnings + Effective Stake) - Threshold)<br>
                           Calculation: Max(0, (${formatCurrency(result.grossWinningsPreTax)} + ${formatCurrency(result.effectiveStake)}) - ${formatCurrency(whtThreshold)})<br>`
                                                    : `Formula: Max(0, Total Gross Winnings - Threshold)<br>
                           Calculation: Max(0, ${formatCurrency(result.grossWinningsPreTax)} - ${formatCurrency(whtThreshold)})<br>`
                                                }
                    Value: ${formatCurrency(result.taxableAmount)}
                </div>
            </div>

            <div class="step">
                <div class="step-title">G. WITHHOLDING TAX (WHT)</div>
                <div class="step-detail">
                    Mode: ${whtMode === 'total_returns' ? 'Applied on Total Returns' : 'Applied on Winnings Only'}<br>
                    Rate: ${whtRate}%<br>
                    Formula: Taxable Amount * Rate<br>
                    Calculation: ${formatCurrency(result.taxableAmount)} * ${whtRate / 100}<br>
                    Value: <span class="highlight">${formatCurrency(result.taxAmount)}</span>
                </div>
            </div>

            <div class="step">
                <div class="step-title">H. FINAL PAYOUT</div>
                <div class="step-detail">
                    Formula: Total Gross Winnings - WHT + (Stake Tax Adjustment if any)<br>
                    Value: <strong>${formatCurrency(result.finalPayout)} ${selectedMarket.currency}</strong>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
                                            `;

                                            // Save HTML using file-saver
                                            const filename = `888Atools_betslip_calcualtor_${selectedMarket.name}_${dateStr}.html`;
                                            const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
                                            saveAs(blob, filename);
                                        }}
                                        style={{
                                            marginTop: '1rem',
                                            width: '100%',
                                            padding: '10px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '8px',
                                            color: 'var(--text-secondary)',
                                            cursor: 'pointer',
                                            fontSize: '0.875rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem'
                                        }}
                                    >
                                        <span>📄</span> Download Breakdown Calcs (HTML)
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default BetslipCalculator

