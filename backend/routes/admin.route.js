import express from "express";
import protect from "../middlewares/auth.middleware.js";
import {
  addUser,
  addUserByUrl,
  approveUser,
  deleteAdmin,
  deleteAllUsers,
  deleteMultipleUsers,
  deleteUser,
  getAllTransactions,
  getCurrentAdmin,
  getOnlyfansInfo,
  getPurchasedUsers,
  getSinglePurchasedUser,
  getSingleUser,
  getSummaryData,
  getUsers,
  loginAdmin,
  refundSubscription,
  registerAdmin,
  toggleMembershipFreeze,
  toggleUserDeactivation,
  updateUser,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.get("/me/:adminId", getCurrentAdmin);
router.delete("/:adminId/delete-account", protect, deleteAdmin);
router.put("/approve-user/:userId", protect, approveUser);
router.get("/users", protect, getUsers);
router.delete("/delete-user/:userId", protect, deleteUser);
router.delete("/delete-users", protect, deleteMultipleUsers);
router.delete("/delete-all-users", protect, deleteAllUsers);
router.get("/all-purchased-users", protect, getPurchasedUsers);
router.get("/all-purchased-users/:userId", protect, getSinglePurchasedUser);
router.put("/refund-subscription/:userId", protect, refundSubscription);
router.put("/deactive-user/:userId", protect, toggleUserDeactivation);
router.put("/freeze-membership/:userId", protect, toggleMembershipFreeze);
router.get("/transactions", protect, getAllTransactions);
router.get("/summary", protect, getSummaryData);
router.post("/add-user", protect, addUser);
router.get("/get-user/:userId", protect, getSingleUser);
router.put("/update-user/:userId", protect, updateUser);
router.post("/get-onlyfans-info", getOnlyfansInfo)
router.post("/add-user-via-url", addUserByUrl)

export default router;
