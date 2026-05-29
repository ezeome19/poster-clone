import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext();

const CART_STORAGE_KEY = 'poster-clone-cart';

const loadCartFromStorage = () => {
    try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
};

const saveCartToStorage = (cart) => {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
        // Silent fail if storage is full
    }
};

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(loadCartFromStorage);
    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        saveCartToStorage(cart);
    }, [cart]);

    const addToCart = useCallback((item) => {
        setCart(prev => {
            const newItem = {
                ...item,
                cartId: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                quantity: item.quantity || 1
            };
            return [...prev, newItem];
        });
    }, []);

    const removeFromCart = useCallback((cartId) => {
        setCart(prev => prev.filter(item => item.cartId !== cartId));
    }, []);

    const updateQuantity = useCallback((cartId, quantity) => {
        if (quantity < 1) return;
        setCart(prev => prev.map(item =>
            item.cartId === cartId ? { ...item, quantity } : item
        ));
    }, []);

    const clearCart = useCallback(() => {
        setCart([]);
    }, []);

    const getCartTotal = useCallback(() => {
        return cart.reduce((sum, item) => {
            const itemPrice = (item.price || 0) + (item.framePrice || 0) + (item.sizeModifier || 0);
            return sum + itemPrice * item.quantity;
        }, 0);
    }, [cart]);

    const getCartCount = useCallback(() => {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }, [cart]);

    const openCart = useCallback(() => setIsCartOpen(true), []);
    const closeCart = useCallback(() => setIsCartOpen(false), []);

    return (
        <CartContext.Provider value={{
            cart,
            isCartOpen,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            getCartTotal,
            getCartCount,
            openCart,
            closeCart
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
};
