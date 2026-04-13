const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const suggestedController = require("../../controllers/customer/suggestedController");

router.get("/", authenticateUser.authenticateUser, authenticateUser.isCustomer, suggestedController.getSuggestedProductsFromFavorites);

module.exports = router;