const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const auth = require("../middlewares/authorizeUser");

// Protected: Create Report
router.post("/", auth.authenticateUser, reportController.createReport);

// Protected: Get My Reports
router.get("/my-reports", auth.authenticateUser, reportController.getMyReports);

// Admin: Get All Reports
router.get("/all", auth.authenticateUser, auth.isAdmin, reportController.getAllReports);

// Admin: Update Status
router.patch("/:id", auth.authenticateUser, auth.isAdmin, reportController.updateReportStatus);

module.exports = router;
