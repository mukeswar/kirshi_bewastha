const Delivery = require("../models/Delivery");
const Order = require("../models/Order");
const User = require("../models/User");
const AppError = require("../utils/AppError");

// 1. Get Pending Orders (For Admin)
// Returns list of processing orders that don't have a delivery assigned yet
exports.getPendingLogistics = async (req, res, next) => {
    try {
        const orders = await Order.find({ status: "processing" })
            .populate("farmer", "name location phone")
            .populate("buyer", "name location phone");

        // Filter out orders that already have a Delivery document
        // This is a simple approach. Optionally, you could do a $lookup aggregate.
        const deliveries = await Delivery.find({ status: { $ne: "cancelled" } }).select("order");
        const assignedOrderIds = deliveries.map(d => d.order.toString());

        const pendingOrders = orders.filter(
            order => !assignedOrderIds.includes(order._id.toString())
        );

        res.status(200).json({
            success: true,
            count: pendingOrders.length,
            data: pendingOrders,
        });
    } catch (error) {
        next(error);
    }
};

// 2. Assign Partner (For Admin)
exports.assignPartner = async (req, res, next) => {
    try {
        const { orderId, partnerId } = req.body;

        const order = await Order.findById(orderId);
        if (!order) return next(new AppError("Order not found", 404));

        const partner = await User.findOne({ _id: partnerId, role: "delivery_partner" });
        if (!partner) return next(new AppError("Delivery Partner not found", 404));

        // Create Delivery Record
        const delivery = await Delivery.create({
            order: orderId,
            assignedTo: partnerId,
            status: "assigned",
            pickup: {
                address: order.deliveryInfo?.address || "Farmer Location", // Simplified
                // You would ideally fetch farmer's full address here
            },
            dropoff: {
                address: order.deliveryInfo?.address,
            },
            trackingHistory: [{
                status: "assigned",
                note: `Assigned to ${partner.name}`,
            }],
        });

        res.status(201).json({
            success: true,
            data: delivery,
        });
    } catch (error) {
        next(error);
    }
};

// 3. Get My Tasks (For Delivery Partner)
exports.getMyTasks = async (req, res, next) => {
    try {
        const deliveries = await Delivery.find({
            assignedTo: req.user.id,
            status: { $nin: ["delivered", "cancelled"] }
        })
            .populate({
                path: "order",
                populate: { path: "farmer buyer", select: "name phone" }
            });

        res.status(200).json({
            success: true,
            count: deliveries.length,
            data: deliveries,
        });
    } catch (error) {
        next(error);
    }
};

// 4. Update Status (For Partner)
exports.updateStatus = async (req, res, next) => {
    try {
        const { id } = req.params; // Delivery ID
        const { status, location, note } = req.body;

        const delivery = await Delivery.findOne({ _id: id, assignedTo: req.user.id });
        if (!delivery) return next(new AppError("Delivery task not found", 404));

        delivery.status = status;

        // Add history
        delivery.trackingHistory.push({
            status,
            location,
            note,
        });

        // Handle specific status timestamps
        if (status === "picked_up") {
            delivery.pickup.completedAt = Date.now();
        } else if (status === "delivered") {
            delivery.dropoff.completedAt = Date.now();

            // Also update the main Order status
            await Order.findByIdAndUpdate(delivery.order, {
                status: "delivered",
                deliveredAt: Date.now()
            });
        }

        await delivery.save();

        res.status(200).json({
            success: true,
            data: delivery,
        });
    } catch (error) {
        next(error);
    }
};

// 5. Get Tracking info (Public/User)
exports.getTracking = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const delivery = await Delivery.findOne({ order: orderId })
            .populate("assignedTo", "name phone");

        if (!delivery) return next(new AppError("Tracking not found for this order", 404));

        res.status(200).json({
            success: true,
            data: delivery,
        });
    } catch (error) {
        next(error);
    }
};
