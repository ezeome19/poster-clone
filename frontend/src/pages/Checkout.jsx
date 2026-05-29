import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFlutterwave, closePaymentModal } from 'flutterwave-react-v3';
import { checkout, verifyOrder } from '../api/api';
import toast, { Toaster } from 'react-hot-toast';
import { ShieldAlert, ImageOff, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Checkout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { cart, getCartTotal, clearCart } = useCart();

    // Check if any item in the cart is from an external source
    const hasExternalItems = cart.some(item => item.isExternal);

    const [form, setForm] = useState({
        email: '',
        fullName: '',
        address: '',
        phone: '',
        paymentMethod: 'card'
    });
    const [copyrightAgreed, setCopyrightAgreed] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);

    const subtotal = getCartTotal();
    const shippingFee = cart.length > 0 ? 1000 : 0;
    const total = subtotal + shippingFee;

    // Build cart products for backend
    const buildOrderProducts = () => {
        return cart.map(item => {
            if (item.isExternal || item.isCustom) {
                return {
                    externalImageUrl: item.externalImageUrl || item.image,
                    imageSource: item.imageSource || 'custom',
                    productType: item.productType || 'Poster',
                    quantity: item.quantity,
                    priceAtPurchase: (item.price || 0) + (item.sizeModifier || 0) + (item.framePrice || 0),
                    frameOptions: {
                        hasFrame: item.frameName && item.frameName !== 'None',
                        material: item.frameName || 'None',
                        color: item.frameName || 'None'
                    }
                };
            }
            return {
                product: item.id,
                quantity: item.quantity,
                priceAtPurchase: (item.price || 0) + (item.sizeModifier || 0) + (item.framePrice || 0),
                frameOptions: {
                    hasFrame: item.frameName && item.frameName !== 'None',
                    material: item.frameName || 'None',
                    color: item.frameName || 'None'
                }
            };
        });
    };

    // Flutterwave hook initialization
    const handleFlutterPayment = useFlutterwave({
        public_key: import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY || 'FLWPUBK_TEST-CHANGEME',
        tx_ref: Date.now().toString(),
        amount: total,
        currency: 'NGN',
        payment_options: 'card,mobilemoney,ussd',
        customer: {
            email: form.email,
            phone_number: form.phone,
            name: form.fullName,
        },
        customizations: {
            title: 'Poster Clone',
            description: `Payment for ${cart.length} item(s)`,
        },
    });

    const handlePlaceOrder = async () => {
        if (!form.email || !form.fullName || !form.address) return toast.error('Please fill all required fields');
        if (hasExternalItems && !copyrightAgreed) {
            return toast.error('Please confirm the copyright disclaimer before ordering');
        }

        setIsInitializing(true);
        const toastId = toast.loading('Initializing secure checkout...');

        try {
            const orderProducts = buildOrderProducts();

            // 1. Initialize checkout on the backend
            const { data: checkoutData } = await checkout({
                ...form,
                products: orderProducts,
                shippingFee
            });

            if (form.paymentMethod === 'card') {
                // 2. Open Flutterwave
                handleFlutterPayment({
                    callback: async (response) => {
                        closePaymentModal();
                        
                        if (response.status === "successful") {
                            toast.loading('Verifying payment...', { id: toastId });
                            try {
                                await verifyOrder({ transaction_id: response.transaction_id });
                                toast.success('Order placed successfully!', { id: toastId });
                                clearCart();
                                navigate('/');
                            } catch (verifyErr) {
                                toast.error('Verification failed. Please contact support.', { id: toastId });
                            }
                        } else {
                            toast.error('Payment failed', { id: toastId });
                        }
                        setIsInitializing(false);
                    },
                    onClose: () => {
                        toast.dismiss(toastId);
                        setIsInitializing(false);
                    },
                    tx_ref: checkoutData.tx_ref,
                    amount: checkoutData.amount,
                    customer: checkoutData.customer
                });
            } else {
                toast.success('Order placed successfully!', { id: toastId });
                clearCart();
                navigate('/');
                setIsInitializing(false);
            }
        } catch (err) {
            console.error("Checkout handle error:", err);
            toast.error(err.response?.data || 'Checkout initialization failed', { id: toastId });
            setIsInitializing(false);
        }
    };

    // Empty cart state
    if (cart.length === 0) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-24 text-center">
                <Toaster />
                <ShoppingBag size={64} className="mx-auto text-gray-200 mb-6" />
                <h1 className="text-3xl font-black mb-4 uppercase tracking-widest">Your cart is empty</h1>
                <p className="text-gray-400 mb-8">Add some items before checking out.</p>
                <button
                    onClick={() => navigate('/')}
                    className="px-10 py-4 bg-black text-white rounded-full font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-colors"
                >
                    Browse Collection
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <Toaster />
            <h1 className="text-3xl font-black mb-8 uppercase tracking-widest">Checkout</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-2xl border shadow-sm">
                        <h3 className="font-bold mb-4 uppercase text-sm text-gray-400">Shipping Details</h3>
                        <div className="flex flex-col gap-4">
                            <input placeholder="Full Name" className="border px-4 py-3 rounded-lg" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
                            <input placeholder="Email Address" className="border px-4 py-3 rounded-lg" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                            <input placeholder="Phone Number" className="border px-4 py-3 rounded-lg" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                            <textarea placeholder="Full Shipping Address" className="border px-4 py-3 rounded-lg" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border shadow-sm">
                        <h3 className="font-bold mb-4 uppercase text-sm text-gray-400">Payment Method</h3>
                        <div className="flex gap-4">
                            <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition ${form.paymentMethod === 'card' ? 'border-black bg-gray-50' : 'border-gray-100 opacity-60'}`}>
                                <input type="radio" name="payment" className="hidden" checked={form.paymentMethod === 'card'} onChange={() => setForm({ ...form, paymentMethod: 'card' })} />
                                <p className="font-bold uppercase text-xs">Card / Online</p>
                            </label>
                            <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition ${form.paymentMethod === 'pod' ? 'border-black bg-gray-50' : 'border-gray-100 opacity-60'}`}>
                                <input type="radio" name="payment" className="hidden" checked={form.paymentMethod === 'pod'} onChange={() => setForm({ ...form, paymentMethod: 'pod' })} />
                                <p className="font-bold uppercase text-xs">Pay on Delivery</p>
                            </label>
                        </div>
                    </div>

                    {/* Copyright disclaimer — only shown for external image orders */}
                    {hasExternalItems && (
                        <div className={`p-5 rounded-2xl border-2 transition-all ${copyrightAgreed ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'}`}>
                            <div className="flex items-start gap-4">
                                <ShieldAlert size={20} className={`shrink-0 mt-0.5 ${copyrightAgreed ? 'text-green-600' : 'text-amber-600'}`} />
                                <div className="flex-1">
                                    <p className="font-bold text-sm mb-2">Copyright & Usage Agreement</p>
                                    <p className="text-xs text-gray-600 leading-relaxed mb-4">
                                        I confirm that I own or have the legal right to use this image. This product is for <strong>personal use only</strong>. I will <strong>not resell</strong> this printed product commercially. I understand that I am solely responsible for any copyright issues.
                                    </p>
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <div
                                            onClick={() => setCopyrightAgreed(!copyrightAgreed)}
                                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all shrink-0 ${copyrightAgreed ? 'bg-green-600 border-green-600' : 'border-gray-300 group-hover:border-amber-500'}`}
                                        >
                                            {copyrightAgreed && <span className="text-white text-xs font-black">✓</span>}
                                        </div>
                                        <span className="text-xs font-bold text-gray-700">I agree to the above terms</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 h-fit sticky top-24">
                    <h3 className="font-bold mb-6 text-xl">Order Summary</h3>

                    {/* Cart items preview */}
                    <div className="space-y-4 mb-6">
                        {cart.map(item => {
                            const itemPrice = (item.price || 0) + (item.sizeModifier || 0) + (item.framePrice || 0);
                            return (
                                <div key={item.cartId} className="flex gap-3 items-center">
                                    <div className="w-14 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-sm truncate">{item.name}</p>
                                        <p className="text-[10px] text-gray-400 uppercase">
                                            {item.sizeLabel && `${item.sizeLabel} • `}{item.frameName && item.frameName !== 'None' ? item.frameName : 'No Frame'} × {item.quantity}
                                        </p>
                                    </div>
                                    <p className="font-black text-sm">₦{(itemPrice * item.quantity).toLocaleString()}</p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex flex-col gap-4 border-b pb-6 mb-6">
                        <div className="flex justify-between items-center font-medium">
                            <p className="text-gray-500">Subtotal ({cart.length} items)</p>
                            <p>₦{subtotal.toLocaleString()}</p>
                        </div>
                        <div className="flex justify-between items-center font-medium">
                            <p className="text-gray-500">Shipping Fee</p>
                            <p>₦{shippingFee.toLocaleString()}</p>
                        </div>
                    </div>
                    <div className="flex justify-between items-center mb-8">
                        <p className="font-black text-2xl uppercase tracking-tighter">Total</p>
                        <p className="font-black text-2xl">₦{total.toLocaleString()}</p>
                    </div>

                    <button
                        onClick={handlePlaceOrder}
                        disabled={hasExternalItems && !copyrightAgreed}
                        className={`w-full py-5 rounded-2xl font-black uppercase text-lg transition shadow-2xl ${
                            hasExternalItems && !copyrightAgreed
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-black text-white hover:bg-gray-800'
                        }`}
                    >
                        Place Order
                    </button>

                    {hasExternalItems && !copyrightAgreed && (
                        <p className="text-center text-[10px] text-amber-500 mt-3 font-bold uppercase tracking-widest">
                            ↑ Please agree to the copyright terms
                        </p>
                    )}

                    <p className="text-center text-[10px] text-gray-400 mt-4 uppercase tracking-widest px-4">Secure encrypted SSL checkout powered by Flutterwave</p>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
