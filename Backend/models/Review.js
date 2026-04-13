const mongoose = require("mongoose");
const User = require("./User"); // Required for aggregation

const reviewSchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true,
        },
        // Who is reviewing?
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        authorRole: {
            type: String,
            enum: ["farmer", "customer"],
            required: true,
        },
        // Who is being reviewed?
        targetUser: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        // Optional: If reviewing a specific product
        targetProduct: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
        },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, maxlength: 500, trim: true },

        // Moderation
        isVisible: { type: Boolean, default: true },
        flags: [{ type: mongoose.Schema.Types.ObjectId, ref: "Report" }],
    },
    { timestamps: true }
);

// Prevent duplicate reviews for same order by same author
reviewSchema.index({ order: 1, author: 1 }, { unique: true });

// Static method to calculate average rating
reviewSchema.statics.calcAverageRating = async function (userId) {
    const stats = await this.aggregate([
        {
            $match: { targetUser: userId, isVisible: true },
        },
        {
            $group: {
                _id: "$targetUser",
                nRating: { $sum: 1 },
                avgRating: { $avg: "$rating" },
            },
        },
    ]);

    if (stats.length > 0) {
        await User.findByIdAndUpdate(userId, {
            ratingStats: {
                average: Math.round(stats[0].avgRating * 10) / 10, // Round to 1 decimal
                count: stats[0].nRating,
            },
        });

        // Auto-Badge Logic: Top Rated
        if (stats[0].avgRating >= 4.5 && stats[0].nRating >= 20) {
            await User.findByIdAndUpdate(userId, { $addToSet: { badges: 'top_rated' } });
        }

    } else {
        await User.findByIdAndUpdate(userId, {
            ratingStats: { average: 0, count: 0 },
        });
    }
};

// Call calcAverageRating after save
reviewSchema.post("save", function () {
    // this.constructor points to the Model
    this.constructor.calcAverageRating(this.targetUser);
});

module.exports = mongoose.model("Review", reviewSchema);
