import express from "express";
import {
  cancelMembership,
  changeEmail,
  changePassword,
  createPaymentIntent,
  createSubscription,
  getUsers,
  updateUser,
} from "../controllers/user.controller.js";
import protect from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post(
  "/:userId/payment/create-payment-intent",
  protect,
  createPaymentIntent
);
router.post(
  "/:userId/payment/create-subscription",
  protect,
  createSubscription
);
router.put("/:userId/update", protect, updateUser);
router.put("/:userId/change-email", protect, changeEmail);
router.put("/:userId/change-password", protect, changePassword);
router.get("/users", getUsers);
router.put("/:userId/cancel-membership", protect, cancelMembership);

export default router;
