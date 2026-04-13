const Product = require("../models/Product");
const mongoose = require("mongoose");


exports.getAllProducts = async (req, res) => {
    try {
        let { page = 1, limit = 10, search, district, municipality } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);

        // ✅ base match: approved only
        const matchStage = { status: "approved" };

        // ✅ location filters (optional)
        if (district) {
            matchStage["location.district"] = { $regex: district, $options: "i" };
        }
        if (municipality) {
            matchStage["location.municipality"] = { $regex: municipality, $options: "i" };
        }

        const pipeline = [
            { $match: matchStage },

            // join farmer
            {
                $lookup: {
                    from: "users",
                    localField: "farmer",
                    foreignField: "_id",
                    as: "farmer",
                },
            },
            { $unwind: "$farmer" },

            // join category
            {
                $lookup: {
                    from: "categories",
                    localField: "category",
                    foreignField: "_id",
                    as: "category",
                },
            },
            { $unwind: "$category" },
        ];

        // ✅ search product + farmer username
        if (search) {
            pipeline.push({
                $match: {
                    $or: [
                        { name: { $regex: search, $options: "i" } },
                        { description: { $regex: search, $options: "i" } },
                        { tags: { $in: [new RegExp(search, "i")] } },
                        { "farmer.username": { $regex: search, $options: "i" } },
                    ],
                },
            });
        }

        // total count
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
            data: products,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};


exports.getLatestProducts = async (req, res) => {
    try {
        const products = await Product.aggregate([
            { $match: { status: "approved" } },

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
            { $unwind: "$category" },

            { $sort: { createdAt: -1 } },
            { $limit: 3 }
        ]);

        return res.status(200).json({
            success: true,
            data: products
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        // validate mongo id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID",
            });
        }

        const product = await Product.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(id),
                    status: "approved", // ✅ only approved
                },
            },

            // join farmer
            {
                $lookup: {
                    from: "users",
                    localField: "farmer",
                    foreignField: "_id",
                    as: "farmer",
                },
            },
            { $unwind: "$farmer" },

            // join category
            {
                $lookup: {
                    from: "categories",
                    localField: "category",
                    foreignField: "_id",
                    as: "category",
                },
            },
            { $unwind: "$category" },
        ]);

        if (!product.length) {
            return res.status(404).json({
                success: false,
                message: "Product not found or not approved",
            });
        }

        return res.status(200).json({
            success: true,
            data: product[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};