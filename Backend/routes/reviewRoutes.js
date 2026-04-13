const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const auth = require("../middlewares/authorizeUser");

// Protected: Submit Review
router.post("/", auth.authenticateUser, reviewController.createReview);

// Public: Get Reviews
router.get("/user/:userId", reviewController.getUserReviews);
router.get("/product/:productId", reviewController.getProductReviews);

module.exports = router;
