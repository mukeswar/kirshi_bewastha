const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
    cropName: { type: String, required: true, trim: true, index: true },
    pricePerUnit: { type: Number, required: true }, // e.g., NPR per kg
    unit: {
        type: String,
        enum: [
            "kg",
            "g",
            "quintal",
            "ton",
            "liter",
            "ml",
            "piece",
            "dozen",
            "bundle",
            "muri",
            "pathi",
            "mana",
            "dharni",
            "sack",
            "bag",
            "crate",
            "box",
            "packet"
        ],
        default: "kg"
    },
    region: { type: String, trim: true }, // optional region
    sourceNote: { type: String }, // e.g., "Ministry Published Price"
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin user
    updatedAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

marketPriceSchema.index({ cropName: 1, region: 1 });

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
