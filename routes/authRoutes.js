const express = require("express");
const authController = require("../controllers/authController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", authController.me);
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", requireAuth, authController.logout);
router.put("/profile", requireAuth, authController.updateProfile);
router.put("/password", requireAuth, authController.changePassword);

module.exports = router;
