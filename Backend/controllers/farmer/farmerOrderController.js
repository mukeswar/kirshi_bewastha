const mongoose = require("mongoose");
const Order = require("../../models/Order");
const Product = require("../../models/Product");

exports.getAllOrders = async (req, res) => {
    try {
        const farmerId = req.user._id;
        let { page = 1, limit = 10, status, search } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);

        const matchStage = {
            farmer: farmerId
        };

        // ✅ status filter (dropdown)
        if (status && status !== "all") {
            matchStage.status = status;
        }

        const pipeline = [
            { $match: matchStage },

            // join product
            {
                $lookup: {
                    from: "products",
                    localField: "product",
                    foreignField: "_id",
                    as: "product"
                }
            },
            { $unwind: "$product" },

            // join buyer
            {
                $lookup: {
                    from: "users",
                    localField: "buyer",
                    foreignField: "_id",
                    as: "buyer"
                }
            },
            { $unwind: "$buyer" }
            ,
            {
                $lookup: {
                    from: "categories",
                    localField: "product.category",
                    foreignField: "_id",
                    as: "category"
                }
            },
            {
                $unwind: {
                    path: "$category",
                    preserveNullAndEmptyArrays: true
                }
            },

            // put it back inside product.category (optional but clean)
            {
                $addFields: {
                    "product.category": "$category"
                }
            },
            {
                $project: { category: 0 } // remove temp field
            },
        ];

        // ✅ search by product name OR buyer username
        if (search) {
            pipeline.push({
                $match: {
                    $or: [
                        { "product.name": { $regex: search, $options: "i" } },
                        { "buyer.username": { $regex: search, $options: "i" } }
                    ]
                }
            });
        }

        // total count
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

exports.acceptOrder = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;

        const order = await Order.findOne({
            _id: id,
            farmer: farmerId,
            status: "pending"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found or already handled"
            });
        }

        order.status = "accepted";
        order.acceptedAt = new Date();

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order accepted",
            data: order
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.rejectOrder = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;
        const { reason } = req.body;

        const order = await Order.findOne({
            _id: id,
            farmer: farmerId,
            status: "pending"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const product = await Product.findById(order.product);
        if (product) {
            product.quantityAvailable += order.quantity;
            await product.save();
        }

        order.status = "rejected";
        order.notes = reason || "Order rejected by farmer";

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order rejected and stock restored"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.counterBargain = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;
        const { pricePerUnit, message } = req.body;

        if (!pricePerUnit) {
            return res.status(400).json({
                success: false,
                message: "Price is required"
            });
        }

        const order = await Order.findOne({
            _id: id,
            farmer: farmerId,
            status: "pending"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found or not negotiable"
            });
        }

        order.bargainHistory.push({
            by: farmerId,
            pricePerUnit,
            message: message || "Counter offer from farmer"
        });

        order.unitPrice = pricePerUnit;
        order.totalPrice = pricePerUnit * order.quantity;

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Counter offer sent",
            data: order
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.markProcessing = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;

        const order = await Order.findOne({
            _id: id,
            farmer: farmerId,
            status: "accepted"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found or invalid state"
            });
        }

        order.status = "processing";
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order marked as processing"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.markDelivered = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;

        const order = await Order.findOne({
            _id: id,
            farmer: farmerId,
            status: "processing"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found or invalid state"
            });
        }

        order.status = "delivered";
        order.deliveredAt = new Date();

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order marked as delivered"
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getOrderDetail = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;

        const order = await Order.findOne({
            _id: id,
            farmer: farmerId
        })
            .populate("product", "name description images pricePerUnit quantityAvailable minQuantity marketPriceReference")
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
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.farmerDashboard = async (req, res) => {
    try {
        const farmerId = req.user._id;

        const stats = await Order.aggregate([
            { $match: { farmer: farmerId } },
            {
                $group: {
                    _id: "$status",
                    total: { $sum: 1 }
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.cancelByFarmer = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { id } = req.params;
        const { message } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: id,
            farmer: farmerId,
            status: { $in: ["pending", "processing"] }
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found or cannot be cancelled"
            });
        }

        const product = await Product.findById(order.product);
        if (product) {
            product.quantityAvailable += order.quantity;
            await product.save();
        }

        order.status = "cancelled";
        order.cancelledAt = new Date();
        order.notes = message || "Cancelled by farmer";

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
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

