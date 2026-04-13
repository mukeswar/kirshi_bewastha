const Review = require("../models/Review");
const Order = require("../models/Order");
const AppError = require("../utils/AppError");

// 1. Create a Review (Two-way: Farmer <-> Buyer)
exports.createReview = async (req, res, next) => {
    try {
        const { orderId, rating, comment } = req.body;
        const authorId = req.user.id; // From Auth Middleware

        // Validate Order
        const order = await Order.findById(orderId);
        if (!order) return next(new AppError("Order not found", 404));

        // Check if Order is Delivered
        if (order.status !== "delivered") {
            return next(new AppError("You can only review delivered orders.", 400));
        }

        // Determine Roles & Target
        let targetUser = null;
        let authorRole = null;

        if (order.buyer.toString() === authorId.toString()) {
            authorRole = "customer";
            targetUser = order.farmer;
        } else if (order.farmer.toString() === authorId.toString()) {
            authorRole = "farmer";
            targetUser = order.buyer;
        } else {
            return next(new AppError("You are not part of this order.", 403));
        }

        // Check for duplicate review
        const existingReview = await Review.findOne({ order: orderId, author: authorId });
        if (existingReview) {
            return next(new AppError("You have already reviewed this order.", 400));
        }

        // Create Review
        const review = await Review.create({
            order: orderId,
            author: authorId,
            authorRole,
            targetUser,
            targetProduct: authorRole === "customer" ? order.product : null, // Only buyers rate products
            rating,
            comment,
        });

        res.status(201).json({
            success: true,
            data: review,
        });
    } catch (error) {
        next(error);
    }
};

// 2. Get Reviews for a User (Public)
exports.getUserReviews = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const reviews = await Review.find({ targetUser: userId, isVisible: true })
            .populate("author", "name profilePic role")
            .sort("-createdAt");

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews,
        });
    } catch (error) {
        next(error);
    }
};

// 3. Get Reviews for a Product (Public)
exports.getProductReviews = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const reviews = await Review.find({ targetProduct: productId, isVisible: true })
            .populate("author", "name profilePic")
            .sort("-createdAt");

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews,
        });
    } catch (error) {
        next(error);
    }
};
