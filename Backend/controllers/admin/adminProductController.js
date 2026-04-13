const mongoose = require("mongoose");
const Product = require("../../models/Product");

/**
 * Get all products (Admin)
 * Filters: status, search
 * Pagination supported
 */
exports.getAllProducts = async (req, res) => {
    try {
        let { page = 1, limit = 10, status, search } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);

        const matchStage = {};

        // filter by status
        if (status) {
            matchStage.status = status;
        }

        const pipeline = [
            { $match: matchStage },

            // join farmer
            {
                $lookup: {
                    from: "users",
                    localField: "farmer",
                    foreignField: "_id",
                    as: "farmer"
                }
            },
            { $unwind: "$farmer" },

            // join category
            {
                $lookup: {
                    from: "categories",
                    localField: "category",
                    foreignField: "_id",
                    as: "category"
                }
            },
            { $unwind: "$category" }
        ];

        // search across product + farmer username
        if (search) {
            pipeline.push({
                $match: {
                    $or: [
                        { name: { $regex: search, $options: "i" } },
                        { description: { $regex: search, $options: "i" } },
                        { tags: { $in: [new RegExp(search, "i")] } },
                        { "farmer.username": { $regex: search, $options: "i" } }
                    ]
                }
            });
        }

        // count before pagination
        const countPipeline = [...pipeline, { $count: "total" }];
        const countResult = await Product.aggregate(countPipeline);
        const total = countResult[0]?.total || 0;

        // pagination
        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit }
        );

        const products = await Product.aggregate(pipeline);

        return res.status(200).json({
            success: true,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            data: products
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

/**
 * Approve product (Admin)
 */
exports.approveProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        product.status = "approved";
        product.rejectionReason = undefined;

        await product.save();

        return res.status(200).json({
            success: true,
            message: "Product approved successfully",
            data: product
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

/**
 * Reject product with reason (Admin)
 */
exports.rejectProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        if (!reason) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required"
            });
        }

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        product.status = "rejected";
        product.rejectionReason = reason;

        await product.save();

        return res.status(200).json({
            success: true,
            message: "Product rejected",
            data: product
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

/**
 * Get single product by ID (Admin)
 */
exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        // validate mongo id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.aggregate([
            {
                $match: { _id: new mongoose.Types.ObjectId(id) }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "farmer",
                    foreignField: "_id",
                    as: "farmer"
                }
            },
            { $unwind: "$farmer" },
            {
                $lookup: {
                    from: "categories",
                    localField: "category",
                    foreignField: "_id",
                    as: "category"
                }
            },
            { $unwind: "$category" }
        ]);

        if (!product.length) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: product[0]
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

