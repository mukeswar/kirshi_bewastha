const express = require("express");
const router = express.Router();
const aiController = require("../controllers/aiController");

// Generate product description from text
router.post("/generate-description", aiController.generateDescription);

module.exports = router;
