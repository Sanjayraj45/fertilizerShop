const express = require("express");
const productController = require("../controllers/productController");
const { requireAdmin } = require("../middleware/authMiddleware");
const { uploadProductImage } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", productController.getProducts);
router.get("/:id/related", productController.getRelatedProducts);
router.get("/:id", productController.getProduct);
router.post("/", requireAdmin, uploadProductImage.single("image"), productController.createProduct);
router.put("/:id", requireAdmin, uploadProductImage.single("image"), productController.updateProduct);
router.delete("/:id", requireAdmin, productController.deleteProduct);

module.exports = router;
