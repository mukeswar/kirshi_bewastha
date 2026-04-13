const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const marketController = require("../../controllers/farmer/farmerCategoryController");

// Get all categories
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isFarmer,
    marketController.getAllCategories
);

module.exports = router;