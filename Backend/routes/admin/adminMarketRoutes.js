const express = require("express");
const router = express.Router();

const authenticateUser = require("../../middlewares/authorizeUser");
const marketController = require("../../controllers/admin/marketController");

// Add new market price
router.post(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    marketController.addMarketPrice
);

// Update market price
router.put(
    "/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    marketController.updateMarketPrice
);

// Delete market price
router.delete(
    "/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    marketController.deleteMarketPrice
);

// Get all market prices (with search + pagination)
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    marketController.getMarketPrices
);

module.exports = router;
