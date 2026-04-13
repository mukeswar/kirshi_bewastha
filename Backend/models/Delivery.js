const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true,
            unique: true,
        },
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Role must be 'delivery_partner'
        },
        status: {
            type: String,
            enum: [
                "pending_assignment",
                "assigned",
                "out_for_pickup",
                "picked_up",
                "in_transit",
                "delivered",
                "failed",
                "cancelled",
            ],
            default: "pending_assignment",
            index: true,
        },
        pickup: {
            location: {
                lat: Number,
                lng: Number,
                address: String,
            },
            scheduledAt: Date,
            completedAt: Date,
        },
        dropoff: {
            location: {
                lat: Number,
                lng: Number,
                address: String,
            },
            completedAt: Date,
            proofOfDelivery: String, // URL to image/signature
        },
        trackingHistory: [
            {
                status: String,
                timestamp: { type: Date, default: Date.now },
                location: { lat: Number, lng: Number },
                note: String,
            },
        ],
    },
    { timestamps: true }
);

module.exports = mongoose.model("Delivery", deliverySchema);
