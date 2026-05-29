const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    category: { type: String, enum: ['Poster', 'Calendar', 'Frame', 'Custom', 'AI-Generated', 'E-Poster', 'E-Card', 'E-Calendar', 'E-Flyer', 'E-Menu', 'Art', 'Canvas', 'Accessory'], required: true },
    subject: { type: String, index: true }, // "Abstract", "Photography", "Vintage", "Anime", "Music", "Nature"
    subcategory: String,
    tags: [String],
    artist: String,
    brand: String,
    originalPrice: Number, // For weekly deals / discounts
    images: [String],
    stock: { type: Number, default: 0 },
    dimensions: {
        width: Number,
        height: Number,
        unit: { type: String, default: 'inches' }
    },
    sizes: [{
        label: String,       // "Small", "Medium", "Large"
        width: Number,
        height: Number,
        priceModifier: { type: Number, default: 0 } // Added to base price
    }],
    isAIGenerated: { type: Boolean, default: false },
    prompt: String, // If AI generated
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
