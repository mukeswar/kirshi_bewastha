const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const marketController = require("../../controllers/farmer/farmerMarketController");

// Get all market prices (with search + pagination)
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isFarmer,
    marketController.getMarketPrices
);

module.exports = router;