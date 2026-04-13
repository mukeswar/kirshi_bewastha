const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const upload = require("../../middlewares/fileUpload");
const productController = require("../../controllers/farmer/productController");

// Create product
router.post(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isFarmer,
    upload.array("images", 5),
    productController.createProduct
);

// Get all products of logged-in farmer
router.get(
    "/my-products",
    authenticateUser.authenticateUser,
    authenticateUser.isFarmer,
    productController.getFarmerProducts
);

// Get single product of logged-in farmer
router.get(
    "/my-products/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isFarmer,
    productController.getSingleProduct
);

// Update product
router.put(
    "/update/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isFarmer,
    upload.array("images", 5),
    productController.updateProduct
);

// Delete product
router.delete(
    "/delete/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isFarmer,
    productController.deleteProduct
);

module.exports = router;
