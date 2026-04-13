const express = require("express");
const router = express.Router();
const logisticsController = require("../controllers/logisticsController");
const auth = require("../middlewares/authorizeUser");

// Admin Routes
router.get("/pending", auth.authenticateUser, auth.isAdmin, logisticsController.getPendingLogistics);
router.post("/assign", auth.authenticateUser, auth.isAdmin, logisticsController.assignPartner);

// Partner Routes
router.get("/my-tasks", auth.authenticateUser, auth.isDeliveryPartner, logisticsController.getMyTasks);
router.patch("/status/:id", auth.authenticateUser, auth.isDeliveryPartner, logisticsController.updateStatus);

// Public/User Routes
router.get("/tracking/:orderId", auth.authenticateUser, logisticsController.getTracking);

module.exports = router;
