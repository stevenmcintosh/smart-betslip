import React from 'react'
import ToolCard from '../components/ToolCard'

const LandingPage = () => {
    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
            {/* Hero Section */}
            <section style={{ textAlign: 'center', padding: '4rem 0 6rem', position: 'relative' }}>
                {/* African-inspired background accent */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '600px',
                    height: '300px',
                    background: 'radial-gradient(circle, rgba(249, 115, 22, 0.15) 0%, rgba(234, 179, 8, 0.1) 40%, rgba(0,0,0,0) 70%)',
                    zIndex: -1,
                    filter: 'blur(40px)'
                }}></div>

                <h1 style={{
                    fontSize: '3.5rem',
                    fontWeight: 800,
                    marginBottom: '1.5rem',
                    background: 'linear-gradient(to right, #ffffff, #fbbf24)', // White to warm yellow/amber
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 4px 12px rgba(0,0,0,0.3)'
                }}>
                    SmartBetSlip <span style={{ color: '#f97316', WebkitTextFillColor: '#f97316' }}>Tools</span>
                </h1>
                <p style={{ fontSize: '1.5rem', color: 'white', fontWeight: 'bold', marginBottom: '1rem' }}>
                    Free betslip calculator with customizable tax rules
                </p>
                <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
                    Essential utilities to help analyze returns, calculate taxes, and optimize your betting strategy across multiple markets.
                </p>
            </section>

            {/* Tools Grid */}
            <section>
                <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                    Available Tools
                </h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '2rem'
                }}>
                    <ToolCard
                        title="Betslip Calculator"
                        description="Calculate potential returns, odds, and bonuses for your bets instantly."
                        link="/calculator"
                        icon="🧮"
                    />
                    {/* Placeholder for future tools */}
                    <div className="glass-panel" style={{ padding: '24px', opacity: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed' }}>
                        <p style={{ color: 'var(--text-secondary)' }}>More tools coming soon...</p>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default LandingPage
