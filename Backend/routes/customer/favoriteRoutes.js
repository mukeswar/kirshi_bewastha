const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const favoriteController = require("../../controllers/customer/favouriteController");

router.post("/", authenticateUser.authenticateUser, authenticateUser.isCustomer, favoriteController.addToFavorite);
router.delete("/:productId", authenticateUser.authenticateUser, authenticateUser.isCustomer, favoriteController.removeFromFavorite);
router.get("/", authenticateUser.authenticateUser, authenticateUser.isCustomer, favoriteController.getMyFavorites);
router.get("/:productId", authenticateUser.authenticateUser, authenticateUser.isCustomer, favoriteController.checkFavorite);

module.exports = router;