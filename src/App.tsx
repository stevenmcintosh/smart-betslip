import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import BetslipCalculator from './tools/BetslipCalculator'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/calculator" element={<BetslipCalculator />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
