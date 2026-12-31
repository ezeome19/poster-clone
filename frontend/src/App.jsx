import React, { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Lenis from 'lenis'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import AIEditor from './pages/AIEditor'
import StockSearch from './pages/StockSearch'
import CustomUpload from './pages/CustomUpload'
import Checkout from './pages/Checkout'
import ExternalImport from './pages/ExternalImport'
import Collection from './pages/Collection'
import Navbar from './components/layout/Navbar'
import CartDrawer from './components/CartDrawer'

function App() {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return undefined
        }
        const lenis = new Lenis()

        let frameId
        function raf(time) {
            lenis.raf(time)
            frameId = requestAnimationFrame(raf)
        }

        frameId = requestAnimationFrame(raf)

        return () => {
            if (frameId) cancelAnimationFrame(frameId)
            lenis.destroy()
        }
    }, [])

    return (
        <div className="min-h-screen bg-white selection:bg-black selection:text-white">
            <Navbar />
            <CartDrawer />
            <main id="main-content" className="pt-24">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/ai" element={<AIEditor />} />
                    <Route path="/stock" element={<StockSearch />} />
                    <Route path="/custom" element={<CustomUpload />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/external" element={<ExternalImport />} />
                    <Route path="/collection/:subject" element={<Collection />} />
                </Routes>
            </main>
        </div>
    )
}

export default App

