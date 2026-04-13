const express = require("express");
const router = express.Router();

const {
    getAllProducts,
    getLatestProducts,
    getProductById,
} = require("../controllers/globalProductController");

// Get all products (pagination, search, status)
router.get("/", getAllProducts);

// Get latest 3 approved products (landing page)
router.get("/latest", getLatestProducts);

// Get product by ID
router.get("/:id", getProductById);

module.exports = router;