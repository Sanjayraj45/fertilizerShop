const express = require("express");
const orderController = require("../controllers/orderController");
const {
    requireAuth,
    requireAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", requireAuth, orderController.placeOrder);
router.get("/", requireAuth, orderController.getMyOrders);
router.get("/admin", requireAdmin, orderController.getAdminOrders);
router.put("/:id/status", requireAdmin, orderController.updateStatus);

module.exports = router;
