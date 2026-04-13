const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const categoryController = require("../../controllers/admin/categoryController");

// CREATE CATEGORY
router.post(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    categoryController.addCategory
);

// GET ALL CATEGORIES
router.get(
    "/",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    categoryController.getAllCategories
);

// UPDATE CATEGORY
router.put(
    "/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    categoryController.updateCategory
);

// DELETE CATEGORY
router.delete(
    "/:id",
    authenticateUser.authenticateUser,
    authenticateUser.isAdmin,
    categoryController.deleteCategory
);

module.exports = router;
