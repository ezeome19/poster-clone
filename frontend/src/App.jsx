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
        const lenis = new Lenis()

        function raf(time) {
            lenis.raf(time)
            requestAnimationFrame(raf)
        }

        requestAnimationFrame(raf)

        return () => {
            lenis.destroy()
        }
    }, [])

    return (
        <div className="min-h-screen bg-white selection:bg-black selection:text-white">
            <Navbar />
            <CartDrawer />
            <div className="pt-24">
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
            </div>
        </div>
    )
}

export default App

