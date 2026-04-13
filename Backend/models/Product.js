const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, index: true },
    description: { type: String, trim: true },
    images: [{ type: String }], // store URLs or paths
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true }, // e.g., 'Vegetable', 'Vitamin A-rich'
    tags: [{ type: String }], // freeform tags or nutrition keywords
    quantityAvailable: { type: Number, required: true, min: 0 }, // in kg or user-defined units
    unit: { type: String, default: 'kg' },
    minQuantity: { type: Number, default: 1, min: 1 }, // minimum order
    pricePerUnit: { type: Number, required: true, min: 0 }, // farmer's price
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    rejectionReason: { type: String },
    marketPriceReference: { type: String, default: "Not Mentioned" }, // populated from MarketPrice at posting time
    location: {
        district: { type: String, trim: true },
        municipality: { type: String, trim: true }
    },
    // metadata
    views: { type: Number, default: 0 },
    avgRating: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
}, {
    timestamps: true
});

// Compound index for search & location filter
productSchema.index({ name: 'text', tags: 'text', description: 'text' });
productSchema.index({ "location.municipality": 1, status: 1 });
productSchema.index({ "location.district": 1, "location.municipality": 1, status: 1 });

module.exports = mongoose.model('Product', productSchema);