const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const productController = require("../../controllers/admin/adminProductController");

// Get all products (filter + search + pagination)
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    productController.getAllProducts
);

// Approve product
router.put(
    "/approve/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    productController.approveProduct
);

// Reject product with reason
router.put(
    "/reject/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    productController.rejectProduct
);

router.get(
    "/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    productController.getProductById
);

module.exports = router;
