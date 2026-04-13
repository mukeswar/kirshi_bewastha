const express = require("express");
const router = express.Router();
const authenticateUser = require("../middlewares/authorizeUser");
const profileController = require("../controllers/profileController");

router.get(
    "/me",
    authenticateUser.authenticateUser,
    profileController.getMyProfile
);

module.exports = router;
