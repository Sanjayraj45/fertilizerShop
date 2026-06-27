const express = require("express");
const adminController = require("../controllers/adminController");
const { requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/stats", requireAdmin, adminController.getStats);

module.exports = router;
