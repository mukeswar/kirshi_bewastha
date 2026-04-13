const mongoose = require("mongoose");
const Favorite = require("../../models/Favorite");
const Product = require("../../models/Product");

/**
 * ADD TO FAVORITES
 */
exports.addToFavorite = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findOne({
            _id: productId,
            status: "approved"
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const favorite = await Favorite.findOneAndUpdate(
            { user: userId, product: productId },
            { user: userId, product: productId },
            { upsert: true, new: true }
        );

        return res.status(200).json({
            success: true,
            message: "Added to favorites",
            data: favorite
        });

    } catch (error) {
        // duplicate key safety
        if (error.code === 11000) {
            return res.status(200).json({
                success: true,
                message: "Already in favorites"
            });
        }

        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

/**
 * REMOVE FROM FAVORITES
 */
exports.removeFromFavorite = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const removed = await Favorite.findOneAndDelete({
            user: userId,
            product: productId
        });

        if (!removed) {
            return res.status(404).json({
                success: false,
                message: "Favorite not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Removed from favorites"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

exports.getMyFavorites = async (req, res) => {
    try {
        const userId = req.user._id;

        const favorites = await Favorite.find({ user: userId })
            .populate("product", "name images pricePerUnit unit farmer")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: favorites
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

exports.checkFavorite = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const isFavorite = await Favorite.exists({
            user: userId,
            product: productId
        });

        return res.status(200).json({
            success: true,
            isFavorite: Boolean(isFavorite)
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};