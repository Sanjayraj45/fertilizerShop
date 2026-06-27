const express = require("express");
const contactController = require("../controllers/contactController");
const { requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", contactController.createMessage);
router.get("/", requireAdmin, contactController.getMessages);

module.exports = router;
