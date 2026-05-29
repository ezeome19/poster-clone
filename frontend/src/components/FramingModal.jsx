import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, ShoppingCart, Check, RotateCw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const PRODUCT_TYPES = [
    { id: 'Poster', label: 'Poster', description: 'A3 / A4 high-quality print', price: 3500, emoji: '🖼️' },
    { id: 'Canvas', label: 'Canvas Print', description: 'Stretched canvas, ready to hang', price: 6000, emoji: '🎨' },
    { id: 'Calendar', label: 'Calendar', description: '12-month personalised calendar', price: 4500, emoji: '📅' },
    { id: 'Card', label: 'Greeting Card', description: 'Glossy fold-out card', price: 1500, emoji: '💌' },
    { id: 'Mug', label: 'Mug', description: '11oz ceramic full-wrap print', price: 2500, emoji: '☕' },
];

const SIZE_OPTIONS = [
    { label: 'Small', portraitW: 8, portraitH: 10, landscapeW: 10, landscapeH: 8, priceModifier: 0 },
    { label: 'Medium', portraitW: 16, portraitH: 20, landscapeW: 20, landscapeH: 16, priceModifier: 2000 },
    { label: 'Large', portraitW: 24, portraitH: 36, landscapeW: 36, landscapeH: 24, priceModifier: 5000 },
];

const FRAME_OPTIONS = [
    { name: 'None', material: 'Paper Only', color: 'White', price: 0, borderStyle: '2px solid #e5e7eb', bgStyle: '#f9fafb' },
    { name: 'Essential Black', material: 'MDF', color: 'Black', price: 5000, borderStyle: '4px solid #111827', bgStyle: '#111827' },
    { name: 'Gramercy Wood', material: 'Wood', color: 'Natural', price: 8000, borderStyle: '4px solid #92400e', bgStyle: 'linear-gradient(135deg, #b45309, #92400e, #78350f, #b45309)' },
    { name: 'Chelsea Gold', material: 'Wood', color: 'Gold', price: 12000, borderStyle: '4px solid #d97706', bgStyle: 'linear-gradient(135deg, #f59e0b, #d97706, #eab308, #d97706)' },
];

const FramingModal = ({ imageUrl, displayUrl, imageSource, onClose, productName }) => {
    const { addToCart, openCart } = useCart();
    const [step, setStep] = useState(1); // 1: product type, 2: size & frame
    const [selectedType, setSelectedType] = useState(null);
    const [selectedSize, setSelectedSize] = useState('Medium');
    const [orientation, setOrientation] = useState('portrait');
    const [selectedFrame, setSelectedFrame] = useState('None');

    const currentSize = SIZE_OPTIONS.find(s => s.label === selectedSize);
    const currentFrame = FRAME_OPTIONS.find(f => f.name === selectedFrame);
    const currentType = PRODUCT_TYPES.find(t => t.id === selectedType);

    const getDimensions = () => {
        if (!currentSize) return '';
        if (orientation === 'landscape') {
            return `${currentSize.landscapeW}×${currentSize.landscapeH}″`;
        }
        return `${currentSize.portraitW}×${currentSize.portraitH}″`;
    };

    const getTotalPrice = () => {
        const base = currentType?.price || 3500;
        const sizeAdd = currentSize?.priceModifier || 0;
        const frameAdd = currentFrame?.price || 0;
        return base + sizeAdd + frameAdd;
    };

    const handleAddToCart = () => {
        const item = {
            name: productName || `Custom ${currentType?.label || 'Print'}`,
            image: displayUrl || imageUrl,
            price: currentType?.price || 3500,
            sizeLabel: selectedSize,
            sizeDimensions: getDimensions(),
            sizeModifier: currentSize?.priceModifier || 0,
            orientation,
            frameName: selectedFrame,
            framePrice: currentFrame?.price || 0,
            productType: selectedType,
            isCustom: true,
            isExternal: Boolean(imageSource),
            externalImageUrl: imageUrl,
            imageSource: imageSource || 'custom'
        };
        addToCart(item);
        toast.success('Added to cart!');
        onClose();
        setTimeout(() => openCart(), 300);
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2rem] w-full max-w-lg max-h-[90vh] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.3)] animate-in zoom-in-95 duration-500 overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-8 pb-4">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 mb-1">
                            Step {step} of 2
                        </p>
                        <h2 className="text-2xl font-black tracking-tighter">
                            {step === 1 ? 'What would you like to make?' : 'Size, Orientation & Frame'}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Image preview strip */}
                {(displayUrl || imageUrl) && (
                    <div className="mx-8 h-28 rounded-2xl overflow-hidden bg-gray-100 relative">
                        <img
                            src={displayUrl || imageUrl}
                            alt="Selected media"
                            className={`w-full h-full object-cover transition-all duration-500 ${orientation === 'landscape' && step === 2 ? 'object-[center_40%]' : ''}`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent flex items-end p-4">
                            <span className="text-white text-xs font-bold uppercase tracking-widest opacity-80">
                                {imageSource || 'Custom Upload'}
                            </span>
                        </div>
                    </div>
                )}

                {/* Step Content */}
                <div className="flex-1 overflow-y-auto px-8 pt-5">
                    {step === 1 ? (
                        /* Product Type Selection */
                        <div className="grid grid-cols-1 gap-3 pb-4">
                            {PRODUCT_TYPES.map(type => (
                                <button
                                    key={type.id}
                                    onClick={() => setSelectedType(type.id)}
                                    className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-200 text-left
                                        ${selectedType === type.id
                                            ? 'border-black bg-gray-50 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.15)]'
                                            : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                                        }`}
                                >
                                    <span className="text-2xl w-10 text-center">{type.emoji}</span>
                                    <div className="flex-1">
                                        <p className="font-black text-sm">{type.label}</p>
                                        <p className="text-gray-400 text-xs">{type.description}</p>
                                    </div>
                                    <p className="font-black text-sm">₦{type.price.toLocaleString()}</p>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                        selectedType === type.id ? 'border-black bg-black' : 'border-gray-200'
                                    }`}>
                                        {selectedType === type.id && <div className="w-2 h-2 rounded-full bg-white" />}
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        /* Size, Orientation & Frame Selection */
                        <div className="space-y-6 pb-4">
                            {/* Orientation Toggle */}
                            <div>
                                <p className="font-black text-xs uppercase tracking-widest mb-3 text-gray-400">Orientation</p>
                                <div className="flex gap-3">
                                    {['portrait', 'landscape'].map(o => (
                                        <button
                                            key={o}
                                            onClick={() => setOrientation(o)}
                                            className={`flex-1 flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                                                orientation === o
                                                    ? 'border-black bg-gray-50'
                                                    : 'border-gray-100 hover:border-gray-200'
                                            }`}
                                        >
                                            {/* Mini orientation preview */}
                                            <div className={`bg-gray-300 rounded-sm ${o === 'portrait' ? 'w-4 h-6' : 'w-6 h-4'}`} />
                                            <span className="font-black text-xs uppercase tracking-widest">
                                                {o === 'portrait' ? 'Portrait ↕' : 'Landscape ↔'}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Size Selection */}
                            <div>
                                <p className="font-black text-xs uppercase tracking-widest mb-3 text-gray-400">Size</p>
                                <div className="grid grid-cols-3 gap-3">
                                    {SIZE_OPTIONS.map(size => {
                                        const dims = orientation === 'landscape'
                                            ? `${size.landscapeW}×${size.landscapeH}″`
                                            : `${size.portraitW}×${size.portraitH}″`;
                                        return (
                                            <button
                                                key={size.label}
                                                onClick={() => setSelectedSize(size.label)}
                                                className={`p-3 rounded-xl border-2 text-center transition-all ${
                                                    selectedSize === size.label
                                                        ? 'border-black bg-black text-white'
                                                        : 'border-gray-100 hover:border-gray-300'
                                                }`}
                                            >
                                                <p className="font-black text-sm">{size.label}</p>
                                                <p className={`text-[10px] mt-1 font-bold ${
                                                    selectedSize === size.label ? 'text-gray-300' : 'text-gray-400'
                                                }`}>{dims}</p>
                                                {size.priceModifier > 0 && (
                                                    <p className={`text-[10px] font-black mt-1 ${
                                                        selectedSize === size.label ? 'text-blue-300' : 'text-blue-600'
                                                    }`}>+₦{size.priceModifier.toLocaleString()}</p>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Frame Selection with Visual Previews */}
                            <div>
                                <p className="font-black text-xs uppercase tracking-widest mb-3 text-gray-400">Frame</p>
                                <div className="grid grid-cols-2 gap-3">
                                    {FRAME_OPTIONS.map(frame => (
                                        <button
                                            key={frame.name}
                                            onClick={() => setSelectedFrame(frame.name)}
                                            className={`p-3 rounded-xl border-2 text-left transition-all relative ${
                                                selectedFrame === frame.name
                                                    ? 'border-black ring-1 ring-black shadow-[0_8px_24px_-8px_rgba(0,0,0,0.15)]'
                                                    : 'border-gray-100 hover:border-gray-300'
                                            }`}
                                        >
                                            {/* Mini frame preview */}
                                            <div className="flex items-center gap-3 mb-2">
                                                <div
                                                    className="relative shrink-0"
                                                    style={{
                                                        width: '40px',
                                                        height: orientation === 'landscape' ? '30px' : '50px',
                                                        border: frame.borderStyle,
                                                        borderRadius: '2px',
                                                        background: frame.name === 'None' ? '#f3f4f6' : undefined,
                                                        overflow: 'hidden'
                                                    }}
                                                >
                                                    {(displayUrl || imageUrl) && (
                                                        <img
                                                            src={displayUrl || imageUrl}
                                                            alt=""
                                                            className="w-full h-full object-cover"
                                                            style={{
                                                                display: 'block'
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-bold text-xs truncate">{frame.name}</p>
                                                    <p className="text-[10px] text-gray-400 uppercase">{frame.material}</p>
                                                </div>
                                            </div>
                                            <p className="font-black text-xs">
                                                {frame.price === 0 ? 'FREE' : `+₦${frame.price.toLocaleString()}`}
                                            </p>
                                            {selectedFrame === frame.name && (
                                                <Check className="absolute top-2 right-2 text-black" size={14} />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* CTA */}
                <div className="p-8 pt-4 border-t border-gray-50">
                    {step === 1 ? (
                        <button
                            disabled={!selectedType}
                            onClick={() => setStep(2)}
                            className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all duration-300
                                ${selectedType
                                    ? 'bg-black text-white hover:bg-blue-600 shadow-xl shadow-black/10'
                                    : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                                }`}
                        >
                            Continue to Sizing <ArrowRight size={16} />
                        </button>
                    ) : (
                        <div className="space-y-3">
                            {/* Price summary */}
                            <div className="flex justify-between items-center px-1">
                                <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Total</span>
                                <span className="font-black text-xl">₦{getTotalPrice().toLocaleString()}</span>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setStep(1)}
                                    className="px-6 py-4 rounded-2xl border-2 border-gray-100 font-black uppercase tracking-widest text-[10px] hover:bg-gray-50 transition flex items-center gap-2"
                                >
                                    <ArrowLeft size={14} /> Back
                                </button>
                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 py-4 rounded-2xl bg-black text-white font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all duration-300 shadow-xl shadow-black/10 flex items-center justify-center gap-3 active:scale-95"
                                >
                                    <ShoppingCart size={16} /> Add to Cart
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FramingModal;
