const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
        farmer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true, min: 0 },
        totalPrice: { type: Number, required: true, min: 0 },

        initialOfferedPrice: { type: Number },
        bargainHistory: [
            {
                by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
                pricePerUnit: Number,
                message: String,
                createdAt: { type: Date, default: Date.now },
            },
        ],

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected", "processing", "delivered", "cancelled"],
            default: "pending",
            index: true,
        },

        // notes optional (you can remove later if you want)
        notes: { type: String },

        deliveryInfo: {
            address: { type: String, trim: true },
            contactName: { type: String, trim: true },
            contactPhone: { type: String, trim: true },
            preferredDeliveryDate: { type: Date },
        },

        acceptedAt: Date,
        deliveredAt: Date,
    },
    { timestamps: true }
);

// ✅ Always compute BEFORE validation (no next needed)
orderSchema.pre("validate", function () {
    // If quantity/unitPrice present, always keep totalPrice consistent
    if (this.quantity != null && this.unitPrice != null) {
        this.totalPrice = Number(this.quantity) * Number(this.unitPrice);
    }
});

module.exports = mongoose.model("Order", orderSchema);
