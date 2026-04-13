const mongoose = require("mongoose");
const Order = require("../../models/Order");
const Product = require("../../models/Product");

exports.placeOrder = async (req, res) => {
    try {
        const buyerId = req.user._id;
        const {
            productId,
            quantity,
            offeredPricePerUnit,
            deliveryInfo,
            message
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ success: false, message: "Invalid product ID" });
        }

        const product = await Product.findOne({
            _id: productId,
            status: "approved"
        });

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        if (quantity < product.minQuantity) {
            return res.status(400).json({
                success: false,
                message: `Minimum order is ${product.minQuantity} ${product.unit}`
            });
        }

        if (quantity > product.quantityAvailable) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock"
            });
        }

        const unitPrice = offeredPricePerUnit || product.pricePerUnit;

        const order = new Order({
            product: product._id,
            farmer: product.farmer,
            buyer: buyerId,
            quantity,
            unitPrice,
            totalPrice: unitPrice * quantity,
            initialOfferedPrice: offeredPricePerUnit,
            deliveryInfo,
            bargainHistory: offeredPricePerUnit ? [{
                by: buyerId,
                pricePerUnit: offeredPricePerUnit,
                message: message || "Initial offer"
            }] : []
        });

        await order.save();

        // ✅ deduct stock
        product.quantityAvailable -= quantity;
        await product.save();

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: order
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};


exports.getMyOrders = async (req, res) => {
    try {
        const buyerId = req.user._id;
        let { page = 1, limit = 10, status } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);

        const matchStage = { buyer: buyerId };

        if (status) {
            matchStage.status = status;
        }

        const pipeline = [
            { $match: matchStage },

            {
                $lookup: {
                    from: "products",
                    localField: "product",
                    foreignField: "_id",
                    as: "product"
                }
            },
            { $unwind: "$product" },

            {
                $lookup: {
                    from: "users",
                    localField: "farmer",
                    foreignField: "_id",
                    as: "farmer"
                }
            },
            { $unwind: "$farmer" },

            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit }
        ];

        const orders = await Order.aggregate(pipeline);

        return res.status(200).json({
            success: true,
            currentPage: page,
            data: orders
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.bargainOrder = async (req, res) => {
    try {
        const buyerId = req.user._id;
        const { orderId, productId, pricePerUnit, message } = req.body;

        if (!pricePerUnit) {
            return res.status(400).json({
                success: false,
                message: "Price per unit is required"
            });
        }

        let order = null;

        // 1️⃣ If orderId exists → use it
        if (orderId) {
            if (!mongoose.Types.ObjectId.isValid(orderId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order ID"
                });
            }

            order = await Order.findOne({
                _id: orderId,
                buyer: buyerId,
                status: "pending"
            });
        }
        // 2️⃣ Else find order by product + buyer
        else if (productId) {
            if (!mongoose.Types.ObjectId.isValid(productId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID"
                });
            }

            order = await Order.findOne({
                product: productId,
                buyer: buyerId,
                status: "pending"
            }).sort({ createdAt: -1 }); // latest order
        }
        else {
            return res.status(400).json({
                success: false,
                message: "Order ID or Product ID is required"
            });
        }

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "No pending order found for bargaining"
            });
        }

        // Optional: limit bargain attempts (example: max 5 buyer bargains)
        const buyerBargains = order.bargainHistory.filter(
            b => b.by.toString() === buyerId.toString()
        );

        if (buyerBargains.length >= 5) {
            return res.status(400).json({
                success: false,
                message: "You have reached maximum bargain attempts"
            });
        }

        // Add bargain
        order.bargainHistory.push({
            by: buyerId,
            pricePerUnit,
            message: message || "Offer from buyer"
        });

        order.unitPrice = pricePerUnit;
        order.totalPrice = pricePerUnit * order.quantity;

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Bargain submitted successfully",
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

exports.cancelOrder = async (req, res) => {
    try {
        const buyerId = req.user._id;
        const { orderId } = req.params;
        const { note } = req.body;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            buyer: buyerId,
            status: "pending"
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
        order.notes = note || "Cancelled by buyer during pending";

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order cancelled and stock restored",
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

exports.cancelAcceptedOrder = async (req, res) => {
    try {
        const buyerId = req.user._id;
        const { orderId } = req.params;
        const { note } = req.body;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            buyer: buyerId,
            status: "accepted"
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
        order.notes = note || "Cancelled by buyer after acceptance";

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Accepted order cancelled successfully",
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


