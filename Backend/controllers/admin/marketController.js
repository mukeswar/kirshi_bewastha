const MarketPrice = require("../../models/MarketPrice");

// Add new market price (Admin)
exports.addMarketPrice = async (req, res) => {
    try {
        const { cropName, pricePerUnit, unit, region, sourceNote } = req.body;

        // duplicate check
        const exists = await MarketPrice.findOne({
            cropName: cropName.trim(),
            region: region?.trim() || ""
        });

        if (exists) {
            return res.status(400).json({
                success: false,
                message: "A price for this crop and region already exists"
            });
        }

        const newPrice = new MarketPrice({
            cropName,
            pricePerUnit,
            unit: unit || "kg",
            region,
            sourceNote,
            updatedBy: req.user._id
        });

        const saved = await newPrice.save();

        return res.status(201).json({
            success: true,
            message: "Market price added successfully",
            data: saved
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// Update existing market price (Admin)
exports.updateMarketPrice = async (req, res) => {
    try {
        const { id } = req.params;
        const { cropName, region } = req.body;

        // check duplicate excluding current document
        if (cropName && region) {
            const duplicate = await MarketPrice.findOne({
                cropName: cropName.trim(),
                region: region.trim(),
                _id: { $ne: id }   // exclude current one
            });

            if (duplicate) {
                return res.status(400).json({
                    success: false,
                    message: "Another entry with same crop and region already exists"
                });
            }
        }

        const updateData = {
            ...req.body,
            updatedBy: req.user._id,
            updatedAt: Date.now()
        };

        const updated = await MarketPrice.findByIdAndUpdate(id, updateData, {
            new: true
        });

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Market price not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Market price updated",
            data: updated
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// Delete market price (Admin)
exports.deleteMarketPrice = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await MarketPrice.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Market price not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Market price deleted"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// Get all market prices (with optional filters)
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
