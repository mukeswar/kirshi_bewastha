const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const orderProductController = require("../../controllers/customer/orderProductController");

// PLACE ORDER
router.post(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.placeOrder
);

// GET CUSTOMER ORDERS
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.getMyOrders
);

// Bargain on an order
router.post(
    "/bargain/:orderId",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.bargainOrder
);

// CANCEL ORDER
router.post(
    "/cancel/:orderId",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.cancelOrder
);

//Cancel Accepted Order
router.post(
    "/cancel-accepted/:orderId",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.cancelAcceptedOrder
);

module.exports = router;