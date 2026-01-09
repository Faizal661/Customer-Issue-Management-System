import express from "express";
import { authController } from "../controllers/auth.controllers";
import { authenticateJWT } from "../middleware/auth.middleware";
const router = express.Router();

router.post("/login", authController.login);
router.post("/register", authController.register);
router.post("/logout", authenticateJWT, authController.logout);

export default router;
