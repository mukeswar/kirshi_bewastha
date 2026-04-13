const MarketPrice = require("../../models/MarketPrice");

exports.getMarketPrices = async (req, res) => {
    try {
        const { cropName, region, page = 1, limit = 10 } = req.query;

        const filter = {};

        // Search by crop name (case-insensitive)
        if (cropName) {
            filter.cropName = { $regex: cropName, $options: "i" };
        }

        // Optional region filter
        if (region) {
            filter.region = region;
        }

        const skip = (page - 1) * limit;

        const [prices, total] = await Promise.all([
            MarketPrice.find(filter)
                .sort({ updatedAt: -1 })
                .skip(skip)
                .limit(Number(limit)),

            MarketPrice.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            currentPage: Number(page),
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            data: prices
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};