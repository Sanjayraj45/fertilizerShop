const express = require("express");
const categoryController = require("../controllers/categoryController");
const { requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", categoryController.getCategories);
router.post("/", requireAdmin, categoryController.createCategory);
router.put("/:id", requireAdmin, categoryController.updateCategory);
router.delete("/:id", requireAdmin, categoryController.deleteCategory);

module.exports = router;
