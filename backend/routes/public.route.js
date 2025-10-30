import express from "express";
import { 
  checkUserByEmail, 
  getUser, 
  incrementOnlyFansVisitorCount, 
  incrementProfileReact, 
  incrementProfileView,
  handleStripeWebhook  
} from "../controllers/public.controller.js";

const router = express.Router();

router.get("/user/:userId", getUser);
router.put("/increment-profile-view/:userId", incrementProfileView);
router.put("/:id/increment-profile-react/:userId", incrementProfileReact);
router.post("/check-user", checkUserByEmail);
router.put("/increment-onlyfans-visitor/:userId", incrementOnlyFansVisitorCount);

// 🚨 CRITICAL: Stripe webhook endpoint
router.post("/webhook/stripe", handleStripeWebhook);

export default router;
