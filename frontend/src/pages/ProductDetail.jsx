import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getProductById } from '../api/api';
import { Check, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast, { Toaster } from 'react-hot-toast';

const SIZE_OPTIONS = [
    { label: 'Small', portraitW: 8, portraitH: 10, landscapeW: 10, landscapeH: 8, priceModifier: 0 },
    { label: 'Medium', portraitW: 16, portraitH: 20, landscapeW: 20, landscapeH: 16, priceModifier: 2000 },
    { label: 'Large', portraitW: 24, portraitH: 36, landscapeW: 36, landscapeH: 24, priceModifier: 5000 },
];

const FRAME_OPTIONS = [
    { name: 'None', material: 'Paper Only', color: 'White', price: 0, border: '2px solid #e5e7eb' },
    { name: 'Essential Black', material: 'MDF', color: 'Black', price: 5000, border: '5px solid #111827' },
    { name: 'Gramercy Wood', material: 'Wood', color: 'Natural', price: 8000, border: '5px solid #92400e' },
    { name: 'Chelsea Gold', material: 'Wood', color: 'Gold', price: 12000, border: '5px solid #d97706' },
];

const ProductDetail = () => {
    const { id } = useParams();
    const { addToCart, openCart } = useCart();
    const [product, setProduct] = useState(null);
    const [selectedSize, setSelectedSize] = useState('Medium');
    const [selectedFrame, setSelectedFrame] = useState('None');
    const [orientation, setOrientation] = useState('portrait');

    useEffect(() => {
        getProductById(id).then(res => setProduct(res.data));
    }, [id]);

    if (!product) return <div className="p-8 text-center">Loading...</div>;

    const currentSize = SIZE_OPTIONS.find(s => s.label === selectedSize);
    const currentFrame = FRAME_OPTIONS.find(f => f.name === selectedFrame);

    const getDimensions = () => {
        if (!currentSize) return '';
        if (orientation === 'landscape') {
            return `${currentSize.landscapeW} × ${currentSize.landscapeH}″`;
        }
        return `${currentSize.portraitW} × ${currentSize.portraitH}″`;
    };

    const totalPrice = product.price + (currentSize?.priceModifier || 0) + (currentFrame?.price || 0);

    const handleAddToCart = () => {
        addToCart({
            id: product._id,
            name: product.name,
            image: product.images?.[0],
            price: product.price,
            sizeLabel: selectedSize,
            sizeDimensions: getDimensions(),
            sizeModifier: currentSize?.priceModifier || 0,
            orientation,
            frameName: selectedFrame,
            framePrice: currentFrame?.price || 0,
            productType: product.category
        });
        toast.success(`${product.name} added to cart!`);
        setTimeout(() => openCart(), 400);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-12">
            <Toaster />

            {/* Image Preview with Frame */}
            <div className="sticky top-24">
                <div
                    className={`rounded-xl overflow-hidden bg-gray-100 shadow-xl transition-all duration-700 ${
                        orientation === 'landscape' ? 'aspect-[4/3]' : 'aspect-[3/4]'
                    }`}
                    style={{
                        border: currentFrame?.border || '2px solid #e5e7eb',
                        padding: currentFrame?.name === 'None' ? '0' : '6px',
                        background: currentFrame?.name === 'None' ? '#f3f4f6' :
                            currentFrame?.name === 'Essential Black' ? '#111827' :
                            currentFrame?.name === 'Gramercy Wood' ? '#92400e' :
                            currentFrame?.name === 'Chelsea Gold' ? '#d97706' : '#f3f4f6'
                    }}
                >
                    <img
                        src={product.images?.[0]}
                        alt={product.name}
                        className="w-full h-full object-cover rounded-sm"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-8">
                <div>
                    <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
                    <p className="text-gray-600 text-lg mb-4">{product.description}</p>
                    <p className="text-3xl font-black">₦{totalPrice.toLocaleString()}</p>
                    {(currentSize?.priceModifier > 0 || currentFrame?.price > 0) && (
                        <p className="text-xs text-gray-400 mt-1">
                            Base ₦{product.price.toLocaleString()}
                            {currentSize?.priceModifier > 0 && ` + Size ₦${currentSize.priceModifier.toLocaleString()}`}
                            {currentFrame?.price > 0 && ` + Frame ₦${currentFrame.price.toLocaleString()}`}
                        </p>
                    )}
                </div>

                {/* Orientation Toggle */}
                <div>
                    <h3 className="font-bold text-sm uppercase tracking-wider mb-4 border-b pb-2">1. Orientation</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {['portrait', 'landscape'].map(o => (
                            <button
                                key={o}
                                onClick={() => setOrientation(o)}
                                className={`flex items-center justify-center gap-3 py-4 rounded-xl border-2 font-medium transition-all ${
                                    orientation === o
                                        ? 'bg-black text-white border-black'
                                        : 'border-gray-200 hover:border-black'
                                }`}
                            >
                                <div className={`rounded-sm ${
                                    orientation === o ? 'bg-white/30' : 'bg-gray-300'
                                } ${o === 'portrait' ? 'w-3 h-5' : 'w-5 h-3'}`} />
                                <span className="text-sm font-bold uppercase tracking-widest">
                                    {o === 'portrait' ? 'Portrait ↕' : 'Landscape ↔'}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Size Selector with Dimensions */}
                <div>
                    <h3 className="font-bold text-sm uppercase tracking-wider mb-4 border-b pb-2">2. Select Size</h3>
                    <div className="grid grid-cols-3 gap-3">
                        {SIZE_OPTIONS.map(size => {
                            const dims = orientation === 'landscape'
                                ? `${size.landscapeW}×${size.landscapeH}″`
                                : `${size.portraitW}×${size.portraitH}″`;
                            return (
                                <button
                                    key={size.label}
                                    onClick={() => setSelectedSize(size.label)}
                                    className={`py-4 px-3 rounded-xl border-2 font-medium transition-all ${
                                        selectedSize === size.label
                                            ? 'bg-black text-white border-black'
                                            : 'border-gray-200 hover:border-black'
                                    }`}
                                >
                                    <p className="font-black text-sm">{size.label}</p>
                                    <p className={`text-[11px] mt-1 ${
                                        selectedSize === size.label ? 'text-gray-300' : 'text-gray-400'
                                    }`}>{dims}</p>
                                    {size.priceModifier > 0 && (
                                        <p className={`text-[10px] font-bold mt-1 ${
                                            selectedSize === size.label ? 'text-blue-300' : 'text-blue-600'
                                        }`}>+₦{size.priceModifier.toLocaleString()}</p>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Frame Selector with Visual Previews */}
                <div>
                    <h3 className="font-bold text-sm uppercase tracking-wider mb-4 border-b pb-2">3. Framing Options</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {FRAME_OPTIONS.map(frame => (
                            <button
                                key={frame.name}
                                onClick={() => setSelectedFrame(frame.name)}
                                className={`p-4 rounded-xl border-2 text-left relative transition-all ${
                                    selectedFrame === frame.name
                                        ? 'border-black ring-1 ring-black shadow-[0_8px_24px_-8px_rgba(0,0,0,0.15)]'
                                        : 'border-gray-100 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    {/* Mini frame preview showing the art inside the frame */}
                                    <div
                                        className="shrink-0 overflow-hidden"
                                        style={{
                                            width: orientation === 'landscape' ? '48px' : '36px',
                                            height: orientation === 'landscape' ? '36px' : '48px',
                                            border: frame.border,
                                            borderRadius: '2px',
                                            padding: frame.name === 'None' ? '0' : '2px',
                                            background: frame.name === 'None' ? '#f3f4f6' :
                                                frame.name === 'Essential Black' ? '#111827' :
                                                frame.name === 'Gramercy Wood' ? '#92400e' :
                                                '#d97706',
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        <img
                                            src={product.images?.[0]}
                                            alt=""
                                            className="w-full h-full object-cover block"
                                            style={{ borderRadius: '1px' }}
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm">{frame.name}</p>
                                        <p className="text-[10px] text-gray-500 uppercase">{frame.material} • {frame.color}</p>
                                    </div>
                                </div>
                                <p className="font-black text-xs">
                                    {frame.price === 0 ? 'Included' : `+₦${frame.price.toLocaleString()}`}
                                </p>
                                {selectedFrame === frame.name && <Check className="absolute top-3 right-3 text-black" size={16} />}
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    className="bg-black text-white py-5 rounded-full text-lg font-bold hover:bg-blue-600 transition-all duration-300 mt-4 flex items-center justify-center gap-3 shadow-xl shadow-black/10 active:scale-95"
                    onClick={handleAddToCart}
                >
                    <ShoppingCart size={20} />
                    Add to Cart — ₦{totalPrice.toLocaleString()}
                </button>
            </div>
        </div>
    );
};

export default ProductDetail;
