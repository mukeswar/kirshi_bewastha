const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
    {
        username: {
            index: true,
            type: String,
            required: true,
            trim: true,
            unique: true,
        },

        name: {
            type: String,
            trim: true
        },

        email: {
            index: true,
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Invalid email format"]
        },

        password: {
            type: String,
            required: true
        },

        role: {
            index: true,
            type: String,
            enum: ["farmer", "customer", "admin", "delivery_partner"],
            required: true
        },

        location: {
            district: { type: String, default: "" },
            municipality: { type: String, default: "" }
        },

        citizenship: {
            type: String,
            default: ""
        },

        isVerified: {
            type: Boolean,
            default: false
        },

        profilePic: {
            type: String,
            default: ""
        },

        phone: {
            type: String,
            required: true,
            trim: true,
            match: [/^[0-9]{7,15}$/, "Invalid phone number"]
        },

        verificationRequest: {
            type: Boolean,
            default: false
        },

        isActive: {
            type: Boolean,
            default: true
        },

        // Rating & Trust
        ratingStats: {
            average: { type: Number, default: 0, index: true },
            count: { type: Number, default: 0 }
        },
        badges: [{
            type: String,
            enum: ['early_adopter', 'verified_seller', 'top_rated', 'punctual']
        }]
    },
    { timestamps: true }
);


module.exports = mongoose.model("User", UserSchema);
