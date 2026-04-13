const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const farmerOrderController = require("../../controllers/farmer/farmerOrderController");

router.get("/", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.getAllOrders);

// dashboard stats
router.get("/dashboard", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.farmerDashboard);

// get single order detail
router.get("/:id", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.getOrderDetail);

// accept order
router.put("/:id/accept", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.acceptOrder);

// reject order (pending only)
router.put("/:id/reject", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.rejectOrder);

// counter bargain
router.put("/:id/counter-bargain", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.counterBargain);
// mark processing
router.put("/:id/processing", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.markProcessing);

// mark delivered
router.put("/:id/delivered", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.markDelivered);

// cancel order by farmer (pending or processing)
router.put("/:id/cancel", authenticateUser.authenticateUser, authenticateUser.isFarmer, farmerOrderController.cancelByFarmer);

module.exports = router;
