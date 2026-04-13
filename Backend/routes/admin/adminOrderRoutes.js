const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const adminOrderController = require("../../controllers/admin/adminOrderController");

// GET ALL ORDERS WITH FILTERS & PAGINATION
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    adminOrderController.adminGetAllOrders
);

//Get ORDER BY ID
router.get(
    "/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    adminOrderController.adminGetOrderById
);

module.exports = router;