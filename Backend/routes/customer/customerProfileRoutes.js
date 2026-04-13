const express = require("express");
const router = express.Router();
const authenticateUser = require("../../middlewares/authorizeUser");
const profileController = require("../../controllers/customer/customerProfileController");
const upload = require("../../middlewares/fileUpload");

router.put(
    "/update",
    authenticateUser.authenticateUser,
    authenticateUser.isCustomer,
    upload.single("profilePic"),
    profileController.updateCustomerProfile
);

module.exports = router;
