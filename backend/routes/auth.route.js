

import express from "express";
import { checkUserStatus, deleteUser, forgotPassword, getCurrentUser, loginUser, registerUser, resetPassword } from "../controllers/auth.controller.js";
import protect from "../middlewares/auth.middleware.js";

const router = express.Router();


router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me/:userId", getCurrentUser);
router.delete("/:userId/delete-account", protect, deleteUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/check-status", protect, checkUserStatus);



export default router;
