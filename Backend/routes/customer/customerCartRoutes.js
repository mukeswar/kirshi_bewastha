const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const orderProductController = require("../../controllers/customer/cartController");

// ADD TO CART
router.post(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.addToCart
);

// VIEW CART
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.getMyCart
);

// remove from cart
router.delete(
    "/remove-from-cart/:productId",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.removeFromCart
);

//Clear Cart
router.delete(
    "/clear-cart",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.clearCart
);

// Place Order from Cart
router.post(
    "/place-order",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    orderProductController.placeOrderFromCart
);

module.exports = router;

