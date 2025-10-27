// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../controllers/auth");

// Public routes
router.post("/signup", authController.signup);
router.post("/login", authController.login);

// Protected routes
router.get("/user", auth, authController.getUser);
router.put("/user", auth, authController.updateUser);
router.delete("/user", auth, authController.deleteUser);
router.get("/users", auth, authController.getAllUsers);
module.exports = router;