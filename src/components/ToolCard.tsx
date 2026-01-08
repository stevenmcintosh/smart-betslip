import React from 'react'
import { Link } from 'react-router-dom'

interface ToolCardProps {
    title: string
    description: string
    link: string
    icon?: React.ReactNode
}

const ToolCard: React.FC<ToolCardProps> = ({ title, description, link, icon }) => {
    return (
        <Link to={link} style={{ textDecoration: 'none' }}>
            <div className="glass-panel" style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column', gap: '16px', transition: 'transform 0.2s' }}>
                <div style={{ fontSize: '2rem', color: 'var(--accent-primary)' }}>
                    {icon || '🛠️'}
                </div>
                <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.25rem' }}>{title}</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: '1.5' }}>{description}</p>
                <div style={{ marginTop: 'auto', color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.875rem' }}>
                    Open Tool &rarr;
                </div>
            </div>
        </Link>
    )
}

export default ToolCard
