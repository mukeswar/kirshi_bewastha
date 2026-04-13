const mongoose = require("mongoose");
const Order = require("../../models/Order");

exports.adminGetAllOrders = async (req, res) => {
    try {
        let { page = 1, limit = 10, status, search } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);

        const matchStage = {};

        // ✅ status filter
        if (status && status !== "all") {
            matchStage.status = status;
        }

        const pipeline = [
            { $match: matchStage },

            // product
            {
                $lookup: {
                    from: "products",
                    localField: "product",
                    foreignField: "_id",
                    as: "product"
                }
            },
            { $unwind: "$product" },

            // farmer
            {
                $lookup: {
                    from: "users",
                    localField: "farmer",
                    foreignField: "_id",
                    as: "farmer"
                }
            },
            { $unwind: "$farmer" },

            // buyer
            {
                $lookup: {
                    from: "users",
                    localField: "buyer",
                    foreignField: "_id",
                    as: "buyer"
                }
            },
            { $unwind: "$buyer" }
        ];

        // ✅ search filter
        if (search) {
            pipeline.push({
                $match: {
                    $or: [
                        { "product.name": { $regex: search, $options: "i" } },
                        { "farmer.username": { $regex: search, $options: "i" } },
                        { "buyer.username": { $regex: search, $options: "i" } }
                    ]
                }
            });
        }

        // count
        const countPipeline = [...pipeline, { $count: "total" }];
        const countResult = await Order.aggregate(countPipeline);
        const total = countResult[0]?.total || 0;

        // pagination
        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit }
        );

        const orders = await Order.aggregate(pipeline);

        return res.status(200).json({
            success: true,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            data: orders
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

exports.adminGetOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findById(id)
            .populate("product")
            .populate("farmer", "username phone location")
            .populate("buyer", "username phone location");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

