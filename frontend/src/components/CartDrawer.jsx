import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

const CartDrawer = () => {
    const navigate = useNavigate();
    const { cart, isCartOpen, closeCart, removeFromCart, updateQuantity, getCartTotal, getCartCount, clearCart } = useCart();

    if (!isCartOpen) return null;

    const total = getCartTotal();
    const count = getCartCount();

    const handleCheckout = () => {
        closeCart();
        navigate('/checkout');
    };

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={closeCart}
            />

            {/* Drawer */}
            <div className="fixed top-0 right-0 bottom-0 z-[201] w-full max-w-md bg-white shadow-[0_0_80px_rgba(0,0,0,0.15)] flex flex-col animate-in slide-in-from-right duration-500">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-xl font-black uppercase tracking-tight">Your Cart</h2>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">
                            {count} {count === 1 ? 'item' : 'items'}
                        </p>
                    </div>
                    <button
                        onClick={closeCart}
                        className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto p-6">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <ShoppingBag size={56} className="text-gray-200 mb-6" />
                            <p className="font-black text-xl mb-2 tracking-tight">Cart is empty</p>
                            <p className="text-gray-400 text-sm mb-8">Discover something extraordinary.</p>
                            <button
                                onClick={closeCart}
                                className="px-8 py-3 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-colors"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6">
                            {cart.map(item => {
                                const itemPrice = (item.price || 0) + (item.framePrice || 0) + (item.sizeModifier || 0);
                                return (
                                    <div key={item.cartId} className="flex gap-4 group">
                                        {/* Image */}
                                        <div className="w-20 h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0 relative">
                                            {item.frameName && item.frameName !== 'None' && (
                                                <div className={`absolute inset-0 z-10 pointer-events-none ${
                                                    item.frameName === 'Essential Black' ? 'border-[3px] border-gray-900' :
                                                    item.frameName === 'Gramercy Wood' ? 'border-[3px] border-amber-700' :
                                                    item.frameName === 'Chelsea Gold' ? 'border-[3px] border-yellow-500' : ''
                                                } rounded-xl`} />
                                            )}
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-sm truncate">{item.name}</h3>
                                            <div className="text-[10px] text-gray-400 uppercase tracking-widest mt-1 space-y-0.5">
                                                {item.sizeLabel && (
                                                    <p>{item.sizeLabel} — {item.sizeDimensions} {item.orientation === 'landscape' ? '↔' : '↕'}</p>
                                                )}
                                                {item.frameName && item.frameName !== 'None' && (
                                                    <p>Frame: {item.frameName}</p>
                                                )}
                                                {item.productType && (
                                                    <p>Type: {item.productType}</p>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between mt-3">
                                                <div className="flex items-center gap-1 bg-gray-50 rounded-full p-0.5">
                                                    <button
                                                        onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                                                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-200 transition"
                                                    >
                                                        <Minus size={12} />
                                                    </button>
                                                    <span className="w-8 text-center text-sm font-black">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                                                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-gray-200 transition"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                                <p className="font-black text-sm">₦{(itemPrice * item.quantity).toLocaleString()}</p>
                                            </div>
                                        </div>

                                        {/* Remove */}
                                        <button
                                            onClick={() => removeFromCart(item.cartId)}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity self-start mt-1"
                                        >
                                            <Trash2 size={14} className="text-red-400 hover:text-red-600 transition-colors" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {cart.length > 0 && (
                    <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-400 font-medium">Subtotal</span>
                            <span className="font-black text-lg">₦{total.toLocaleString()}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mb-4 uppercase tracking-widest">
                            Shipping calculated at checkout
                        </p>

                        <button
                            onClick={handleCheckout}
                            className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all duration-300 flex items-center justify-center gap-3 shadow-xl shadow-black/10 active:scale-95"
                        >
                            Proceed to Checkout <ArrowRight size={14} />
                        </button>

                        <button
                            onClick={clearCart}
                            className="w-full py-3 mt-2 text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-red-500 transition-colors"
                        >
                            Clear Cart
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default CartDrawer;
