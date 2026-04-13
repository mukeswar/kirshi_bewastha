const Favorite = require("../../models/Favorite");
const Product = require("../../models/Product");

exports.getSuggestedProductsFromFavorites = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1️⃣ Get user's favorite products
        const favorites = await Favorite.find({ user: userId })
            .populate("product", "category tags location");

        // If no favorites → fallback
        if (!favorites.length) {
            const fallbackProducts = await Product.find({ status: "approved" })
                .sort({ createdAt: -1 })
                .limit(10);

            return res.status(200).json({
                success: true,
                source: "latest",
                data: fallbackProducts
            });
        }

        // 2️⃣ Extract data from favorites
        const favoriteProductIds = [];
        const categoryIds = new Set();
        const tags = new Set();
        const districts = new Set();

        favorites.forEach(fav => {
            if (!fav.product) return;

            favoriteProductIds.push(fav.product._id);
            if (fav.product.category) categoryIds.add(fav.product.category.toString());
            if (fav.product.tags?.length) {
                fav.product.tags.forEach(tag => tags.add(tag));
            }
            if (fav.product.location?.district) {
                districts.add(fav.product.location.district);
            }
        });

        // 3️⃣ Find similar products
        const suggestedProducts = await Product.find({
            status: "approved",
            _id: { $nin: favoriteProductIds }, // exclude already liked
            $or: [
                { category: { $in: [...categoryIds] } },
                { tags: { $in: [...tags] } },
                { "location.district": { $in: [...districts] } }
            ]
        })
            .sort({ views: -1, createdAt: -1 })
            .limit(10);

        return res.status(200).json({
            success: true,
            source: "favorites",
            data: suggestedProducts
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};
