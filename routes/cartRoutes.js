const express = require("express");
const cartController = require("../controllers/cartController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth);

router.get("/", cartController.getCart);
router.post("/", cartController.addToCart);
router.delete("/clear", cartController.clearCart);
router.put("/:id", cartController.updateCartItem);
router.delete("/:id", cartController.removeCartItem);

module.exports = router;
