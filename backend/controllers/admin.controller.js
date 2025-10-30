import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { calculateRemainingPlanDays } from "../utils/util.js";
import Membership from "../models/transaction.model.js";
import { stripe } from "../index.js";
import Transaction from "../models/transaction.model.js";
import moment from "moment";
import { chromium } from "playwright";

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });
};

export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).send({ error: "User already exists" });
    }

    const user = await User.create({ name, email, password, role });

    const token = generateToken(user._id);

    const { password: _, ...userData } = user._doc;

    res.status(201).send({ success: true, user: userData, token });
  } catch (error) {
    res.status(500).send({ error: "Server error", details: error.message });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, role: "Admin" }).select(
      "+password"
    );
    if (!user) {
      return res.status(400).send({ error: "Invalid credentials" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).send({ error: "Invalid credentials" });
    }

    const token = generateToken(user._id);

    const { password: _, ...userData } = user._doc;

    res.status(200).send({ success: true, user: userData, token });
  } catch (error) {
    res.status(500).send({ error: "Server error", details: error.message });
  }
};

export const getCurrentAdmin = async (req, res) => {
  const { adminId } = req.params;

  // console.log("hello");

  try {
    const user = await User.findById({ _id: adminId, role: "Admin" }).select(
      "-password -paymentIntentId"
    );

    // console.log(userId);

    if (!user) {
      return res.status(404).send({ error: "Admin not found" });
    }

    return res.status(200).send({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).send({
      error: "Server error",
      details: error.message,
    });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;

    if (req.user.id !== adminId) {
      return res.status(403).send({
        success: false,
        message: "Not authorized to delete this admin.",
      });
    }

    const deletedUser = await User.findByIdAndDelete({
      _id: adminId,
      role: "Admin",
    });

    if (!deletedUser) {
      return res
        .status(404)
        .send({ success: false, message: "Admin not found." });
    }

    res
      .status(200)
      .send({ success: true, message: "Admin deleted successfully." });
  } catch (error) {
    res.status(500).send({ success: false, message: "Server error.", error });
  }
};

export const approveUser = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!req.user?.id) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized: You cant approve usesr",
      });
    }

    const admin = await User.findById(req.user.id);

    if (!admin || admin.role !== "Admin") {
      return res
        .status(400)
        .send({ success: false, message: "You cant approve usesr" });
    }

    const user = await User.findById(userId);

    if (!user)
      return res
        .status(404)
        .send({ success: false, message: "User not found." });

    user.isApproved = !user.isApproved;

    await user.save();

    res
      .status(200)
      .send({ success: true, message: "User approved successfully!!" });
  } catch (error) {
    res
      .status(500)
      .send({ success: false, message: "Server error.", error: error.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    const search = req.query.search || "";

    // Base filter: only Users
    console.log(search);
    
    const filter = { role: "User" };

    // Add search filter if search query exists
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { userName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const totalUsers = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select('name userName email isApproved createdAt profileImg')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    return res.status(200).send({
      success: true,
      data: users,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("Error fetching users:", err);
    return res.status(500).send({ success: false, message: "Server Error" });
  }
};


export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!req.user.id) {
      return res.status(403).send({
        success: false,
        message: "Not authorized to delete this User",
      });
    }

    console.log(req.user);

    const admin = await User.findOne({ _id: req.user.id, role: "Admin" });

    if (!admin) {
      return res.status(403).send({
        success: false,
        message: "Not authorized to delete this user, you are not admin",
      });
    }

    const deletedUser = await User.findByIdAndDelete({
      _id: userId,
      role: "User",
    });

    if (!deletedUser) {
      return res
        .status(404)
        .send({ success: false, message: "User not found." });
    }

    res
      .status(200)
      .send({ success: true, message: "User deleted successfully." });
  } catch (error) {
    res.status(500).send({ success: false, message: "Server error.", error });
  }
};

export const deleteMultipleUsers = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide an array of user IDs to delete",
      });
    }

    // Delete users where _id matches any in the array
    const result = await User.deleteMany({ _id: { $in: ids } });

    return res.status(200).json({
      success: true,
      message: `${result.deletedCount} user(s) deleted successfully`,
    });
  } catch (error) {
    console.error("Error deleting users:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

export const deleteAllUsers = async (req, res) => {
  try {
    // check if logged-in user exists
    if (!req.user?.id) {
      return res.status(403).send({
        success: false,
        message: "Not authorized. Please log in.",
      });
    }

    // check if user is admin
    const admin = await User.findOne({ _id: req.user.id, role: "Admin" });

    if (!admin) {
      return res.status(403).send({
        success: false,
        message: "Not authorized. You are not an admin.",
      });
    }

    // delete all users except admin(s)
    const result = await User.deleteMany({ role: "User" });

    res.status(200).send({
      success: true,
      message: `${result.deletedCount} users deleted successfully.`,
    });
  } catch (error) {
    console.error("Delete all users error:", error);
    res.status(500).send({
      success: false,
      message: "Server error.",
      error,
    });
  }
};

export const getPurchasedUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {
      role: "User",
      isPlanActive: true,
    };

    const totalUsers = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select('_id profileImg userName nationality identity view isApproved planDuration subscriptionId isPlanFrozen planStartDate')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const usersWithSelectedData = users.map((user) => ({
      _id: user._id,
      profileImg: user.profileImg,
      username: user.userName,
      nationality: user.nationality,
      identity: user.identity,
      view: user.view,
      isApproved: user.isApproved,
      remainingPlanDays: calculateRemainingPlanDays(user),
      planDuration: user.planDuration,
      subscriptionId: user.subscriptionId,
      isPlanFrozen: user.isPlanFrozen,
    }));

    return res.status(200).send({
      success: true,
      data: usersWithSelectedData,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: page,
    });
  } catch (err) {
    console.error("Error fetching users:", err);
    return res.status(500).send({ success: false, message: "Server Error" });
  }
};

export const getSinglePurchasedUser = async (req, res) => {
  const { userId } = req.params;

  if (!req.user?.id) {
    return res.status(400).send({ error: "You are not authenticated" });
  }

  try {
    const admin = await User.findOne({
      _id: req.user.id,
      role: "Admin",
    }).select("-password -paymentIntentId");
    if (!admin) {
      return res.status(404).send({ error: "Admin not found" });
    }

    const user = await User.findById(userId).select(
      "profileImg username purchases"
    );
    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }

    const memberships = await Membership.find({ userId: userId }).sort({
      paymentDate: -1,
    });

    return res.status(200).send({
      success: true,
      user: {
        profileImg: user.profileImg,
        userName: user.userName,
        totalPurchases: user.purchases.length,
        memberships,
      },
    });
  } catch (error) {
    console.error("Error fetching purchased user:", error);
    return res.status(500).send({
      error: "Server error",
      details: error.message,
    });
  }
};

export const refundSubscription = async (req, res) => {
  const { userId } = req.params;

  if (!req.user?.id) {
    return res.status(400).send({ error: "You are not authenticated" });
  }

  try {
    const admin = await User.findOne({
      _id: req.user.id,
      role: "Admin",
    }).select("-password -paymentIntentId");
    if (!admin) {
      return res.status(404).send({ error: "Admin not found" });
    }

    const user = await User.findById(userId).select('subscriptionId isPlanActive planDuration');
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // console.log(user);

    const subscriptionId = user.subscriptionId;
    if (!subscriptionId) {
      return res
        .status(400)
        .json({ success: false, message: "No subscription found for user" });
    }

    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: [
        "latest_invoice.payment_intent",
        "latest_invoice.payment_intent.charges",
      ],
    });

    const invoice = subscription.latest_invoice;
    console.log(subscription);
    if (!invoice) {
      return res.status(400).json({
        success: false,
        message: "No invoice found for this subscription.",
      });
    }

    let chargeId = invoice.charge;
    if (!chargeId && invoice.payment_intent?.charges?.data?.length > 0) {
      chargeId = invoice.payment_intent.charges.data[0].id;
    }

    if (!chargeId) {
      return res.status(400).json({
        success: false,
        message:
          "No successful payment found to refund. The user may not have been charged yet.",
      });
    }

    const paymentIntent = invoice.payment_intent;
    if (paymentIntent && paymentIntent.status !== "succeeded") {
      return res.status(400).json({
        success: false,
        message: `Cannot refund: Payment intent status is ${paymentIntent.status}`,
      });
    }

    const refund = await stripe.refunds.create({
      charge: chargeId,
      reason: "requested_by_customer",
    });

    await stripe.subscriptions.del(subscriptionId);

    user.subscriptionId = null;
    user.isPlanActive = false;
    user.planDuration = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Subscription refunded and cancelled successfully",
      refund,
      user,
    });
  } catch (error) {
    console.error("Refund subscription error:", error);
    res.status(500).json({
      success: false,
      message: "Error processing refund",
    });
  }
};

export const toggleUserDeactivation = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!req.user?.id) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized: You can't deactivate users",
      });
    }

    const admin = await User.findById(req.user.id);

    if (!admin || admin.role !== "Admin") {
      return res.status(403).send({
        success: false,
        message: "Access denied: Only admins can do this",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res
        .status(404)
        .send({ success: false, message: "User not found." });
    }

    user.isAccountDeactivated = !user.isAccountDeactivated;

    await user.save();

    res.status(200).send({
      success: true,
      message: user.isAccountDeactivated
        ? "User account deactivated successfully!"
        : "User account reactivated successfully!",
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Server error.",
      error: error.message,
    });
  }
};

export const toggleMembershipFreeze = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!req.user?.id) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized: You can't frozen membership",
      });
    }

    const admin = await User.findById(req.user.id);

    if (!admin || admin.role !== "Admin") {
      return res.status(403).send({
        success: false,
        message: "Access denied: Only admins can do this",
      });
    }

    const user = await User.findOne({ _id: userId, isPlanActive: true });

    if (!user) {
      return res
        .status(404)
        .send({ success: false, message: "User not found." });
    }

    // user.isPlanFrozen  = !user.isPlanFrozen;

    // await user.save();

    if (!user.isPlanFrozen) {
      // Freezing the plan
      user.isPlanFrozen = true;
      user.freezePeriods.push({
        start: new Date(),
        end: null,
      });
    } else {
      // Unfreezing the plan
      user.isPlanFrozen = false;

      // Find the last freeze period and set its end date
      const lastFreeze = user.freezePeriods[user.freezePeriods.length - 1];
      if (lastFreeze && !lastFreeze.end) {
        lastFreeze.end = new Date();
      }
    }

    await user.save();

    res.status(200).send({
      success: true,
      message: user.isPlanFrozen
        ? "User membership has been frozen successfully!"
        : "User membership has been activated successfully!",
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Server error.",
      error: error.message,
    });
  }
};

export const getAllTransactions = async (req, res) => {
  if (!req.user?.id) {
    return res.status(403).send({
      success: false,
      message: "Unauthorized: You can't get transactions data",
    });
  }

  const admin = await User.findById(req.user.id);

  if (!admin || admin.role !== "Admin") {
    return res.status(403).send({
      success: false,
      message: "Access denied: Only admins can do this",
    });
  }

  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const totalTransactions = await Transaction.countDocuments();

    const transactions = await Transaction.find({})
      .sort({ paymentDate: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", "userName email profileImg");

    res.status(200).send({
      success: true,
      count: transactions.length,
      totalTransactions,
      totalPages: Math.ceil(totalTransactions / limit),
      currentPage: page,
      transactions,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Failed to fetch transactions",
      error: error.message,
    });
  }
};

export const getSummaryData = async (req, res) => {
  const filter = req.query.filter ? JSON.parse(req.query.filter) : {};
  const productStats = filter.productStats || "monthly";

  if (!req.user?.id) {
    return res.status(403).send({
      success: false,
      message: "Unauthorized: You can't get transactions data",
    });
  }
  try {
    const admin = await User.findById(req.user.id).select('role');

    if (!admin || admin.role !== "Admin") {
      return res.status(403).send({
        success: false,
        message: "Access denied: Only admins can do this",
      });
    }

    const now = moment();
    const currentMonthStart = now.startOf("month").toDate();
    const currentMonthEnd = now.endOf("month").toDate();

    const lastMonthStart = moment()
      .subtract(1, "month")
      .startOf("month")
      .toDate();
    const lastMonthEnd = moment().subtract(1, "month").endOf("month").toDate();

    const currentEarningsResult = await Transaction.aggregate([
      {
        $match: {
          paymentDate: {
            $gte: currentMonthStart.toISOString(),
            $lte: currentMonthEnd.toISOString(),
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$price" }
        }
      }
    ]);

    const lastEarningsResult = await Transaction.aggregate([
      {
        $match: {
          paymentDate: {
            $gte: lastMonthStart.toISOString(),
            $lte: lastMonthEnd.toISOString(),
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$price" }
        }
      }
    ]);

    const currentEarnings = currentEarningsResult[0]?.total || 0;
    const lastEarnings = lastEarningsResult[0]?.total || 0;

    const diff = currentEarnings - lastEarnings;
    const percentageChange =
      lastEarnings === 0 ? 100 : ((diff / lastEarnings) * 100).toFixed(2);
    const isEarningIncrease = diff >= 0;

    const currentSalesResult = await Transaction.aggregate([
      {
        $match: {
          paymentDate: {
            $gte: currentMonthStart.toISOString(),
            $lte: currentMonthEnd.toISOString(),
          }
        }
      },
      {
        $group: {
          _id: "$userId"
        }
      },
      {
        $count: "uniqueUsers"
      }
    ]);

    const lastSalesResult = await Transaction.aggregate([
      {
        $match: {
          paymentDate: {
            $gte: lastMonthStart.toISOString(),
            $lte: lastMonthEnd.toISOString(),
          }
        }
      },
      {
        $group: {
          _id: "$userId"
        }
      },
      {
        $count: "uniqueUsers"
      }
    ]);

    const currentSales = currentSalesResult[0]?.uniqueUsers || 0;
    const lastSales = lastSalesResult[0]?.uniqueUsers || 0;

    const salesDiff = currentSales - lastSales;
    const salesPercentageChange =
      lastSales === 0 ? 100 : ((salesDiff / lastSales) * 100).toFixed(2);
    const isSalesIncrease = salesDiff >= 0;

    const currentNewUsers = await User.countDocuments({
      createdAt: { $gte: currentMonthStart, $lte: currentMonthEnd },
      role: "User",
    });

    const lastNewUsers = await User.countDocuments({
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
      role: "User",
    });

    const userDiff = currentNewUsers - lastNewUsers;
    const newUserPercentageChange =
      lastNewUsers === 0 ? 100 : ((userDiff / lastNewUsers) * 100).toFixed(2);
    const isNewUserIncrease = userDiff >= 0;

    const todayStart = moment().startOf("day").toDate();
    const todayEnd = moment().endOf("day").toDate();

    const yesterdayStart = moment().subtract(1, "day").startOf("day").toDate();
    const yesterdayEnd = moment().subtract(1, "day").endOf("day").toDate();

    const pendingToday = await User.countDocuments({
      isApproved: false,
      createdAt: { $gte: todayStart, $lte: todayEnd },
      role: "User",
    });

    const pendingYesterday = await User.countDocuments({
      isApproved: false,
      createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd },
      role: "User",
    });

    const pendingDiff = pendingToday - pendingYesterday;
    const pendingPercentageChange =
      pendingYesterday === 0
        ? 100
        : ((pendingDiff / pendingYesterday) * 100).toFixed(2);
    const isPendingIncrease = pendingDiff >= 0;

    const currentYear = new Date().getFullYear();

    const yearlyEarnings = await Transaction.aggregate([
      {
        $addFields: {
          paymentDateObj: { $toDate: "$paymentDate" },
        },
      },
      {
        $match: {
          paymentDateObj: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$paymentDateObj" },
          total: { $sum: "$price" },
        },
      },
      {
        $project: {
          month: "$_id",
          balance: "$total",
          _id: 0,
        },
      },
      { $sort: { month: 1 } },
    ]);

    const fullYearData = Array.from({ length: 12 }, (_, i) => {
      const monthIndex = i + 1;
      const monthName = moment().month(i).format("MMM");
      const found = yearlyEarnings.find((e) => e.month === monthIndex);
      return {
        date: monthName,
        balance: found ? found.balance : 0,
      };
    });

    const thisTime = new Date();
    let planStatsStartDate;

    switch (productStats) {
      case "Daily":
        planStatsStartDate = new Date(
          thisTime.getFullYear(),
          thisTime.getMonth(),
          thisTime.getDate()
        );
        break;
      case "Weekly": {
        const day = thisTime.getDay();
        const diff = thisTime.getDate() - day + (day === 0 ? -6 : 1);
        planStatsStartDate = new Date(
          thisTime.getFullYear(),
          thisTime.getMonth(),
          diff
        );
        break;
      }
      case "Monthly":
        planStatsStartDate = new Date(
          thisTime.getFullYear(),
          thisTime.getMonth(),
          1
        );
        break;
      case "Yearly":
        planStatsStartDate = new Date(thisTime.getFullYear(), 0, 1);
        break;
      default:
        planStatsStartDate = new Date(0);
    }

    const planStats = await Transaction.aggregate([
      {
        $addFields: {
          paymentDateObj: { $toDate: "$paymentDate" },
        },
      },
      {
        $match: {
          paymentDateObj: { $gte: planStatsStartDate },
        },
      },
      {
        $group: {
          _id: { userId: "$userId", planDuration: "$planDuration" },
        },
      },
      {
        $group: {
          _id: "$_id.planDuration",
          uniqueUserCount: { $sum: 1 },
        },
      },
      {
        $project: {
          planDuration: "$_id",
          count: "$uniqueUserCount",
          _id: 0,
        },
      },
      { $sort: { planDuration: 1 } },
    ]);

    res.status(200).send({
      currentEarnings,
      earningPercentageChange: percentageChange,
      isEarningIncrease,

      currentSales,
      salesPercentageChange,
      isSalesIncrease,

      currentNewUsers,
      newUserPercentageChange,
      isNewUserIncrease,

      pendingToday,
      pendingPercentageChange,
      isPendingIncrease,

      yearlyEarnings: fullYearData,

      planStats,
    });
  } catch (error) {
    console.error("Error fetching monthly earnings:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const addUser = async (req, res) => {
  const {
    description,
    profileImg,
    email,
    password,
    userName,
    name,
    identity,
    age,
    nationality,
    eyeColor,
    hairColor,
    height,
    view,
    react,
    remainingDays,
    onlyFansInfo,
  } = req.body;

  try {
    // console.log(JSON.stringify(req.body.description));

    // const existingUser = await User.findOne({ email });
    // if (existingUser) {
    //   return res
    //     .status(400)
    //     .json({ success: false, message: "User already exists" });
    // }

    if (email) {
      const existUser = await User.findOne(email);
      if (existUser) {
        return res.status(400).send({
          success: false,
          message: "User already exist",
        });
      }
    }

    const newUser = new User({
      description: description?.trim() || "",
      profileImg: profileImg?.trim() || "",
      email,
      password,
      userName: userName?.trim() || "",
      name: name?.trim() || "",
      identity: identity !== "Select Identity" ? identity : "",
      age: typeof age === "number" && !isNaN(age) ? age : null,
      nationality: nationality !== "Select Nationality" ? nationality : "",
      eyeColor: eyeColor !== "Select Color" ? eyeColor : "",
      hairColor: hairColor !== "Select Color" ? hairColor : "",
      height: height !== "Select Height" ? height : "",
      view: typeof view === "number" ? view : 0,
      react: typeof react === "number" ? react : 0,
      remainingDays: typeof remainingDays === "number" ? remainingDays : 0,
      onlyFansInfo: {
        video:
          onlyFansInfo?.video !== undefined && onlyFansInfo?.video !== null
            ? Number(onlyFansInfo.video)
            : null,
        img:
          onlyFansInfo?.img !== undefined && onlyFansInfo?.img !== null
            ? Number(onlyFansInfo.img)
            : null,
        react:
          onlyFansInfo?.react !== undefined && onlyFansInfo?.react !== null
            ? Number(onlyFansInfo.react)
            : null,
        imgs:
          Array.isArray(onlyFansInfo?.imgs) && onlyFansInfo.imgs.length > 0
            ? onlyFansInfo.imgs
            : [],
        videos:
          typeof onlyFansInfo?.videos === "string" &&
          onlyFansInfo.videos.trim() !== ""
            ? onlyFansInfo.videos.trim()
            : "",
      },
      isApproved: true,
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: "User added successfully",
      user: newUser,
    });
  } catch (error) {
    console.error("Add user error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getSingleUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId).select(
      "-password -paymentIntentId"
    );

    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }

    return res.status(200).send({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).send({
      error: "Server error",
      details: error.message,
    });
  }
};

export const updateUser = async (req, res) => {
  const { userId } = req.params;
  const {
    description,
    profileImg,
    userName,
    name,
    email,
    password,
    identity,
    age,
    nationality,
    eyeColor,
    hairColor,
    height,
    onlyFansInfo,
  } = req.body;

  try {
    // console.log("hello",email, description, userName);

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .send({ success: false, message: "User not found" });

    const userWithEmail = await User.findOne({ email });

    if (user.email !== email && userWithEmail) {
      return res.status(400).send({
        success: false,
        message: "Already user exist with this email",
      });
    }

    if (description !== undefined && description !== null && description !== "")
      user.description = description;

    if (onlyFansInfo && typeof onlyFansInfo === "object") {
      if (
        onlyFansInfo.video !== undefined &&
        onlyFansInfo.video !== null &&
        onlyFansInfo.video !== ""
      ) {
        user.onlyFansInfo.video = Number(onlyFansInfo.video);
      }
      if (
        onlyFansInfo.img !== undefined &&
        onlyFansInfo.img !== null &&
        onlyFansInfo.img !== ""
      ) {
        user.onlyFansInfo.img = Number(onlyFansInfo.img);
      }
      if (
        onlyFansInfo.react !== undefined &&
        onlyFansInfo.react !== null &&
        onlyFansInfo.react !== ""
      ) {
        user.onlyFansInfo.react = Number(onlyFansInfo.react);
      }

      if (
        onlyFansInfo.imgs !== undefined &&
        onlyFansInfo.imgs !== null &&
        Array.isArray(onlyFansInfo.imgs)
      ) {
        user.onlyFansInfo.imgs = onlyFansInfo.imgs;
      }

      if (
        onlyFansInfo.videos !== undefined &&
        onlyFansInfo.videos !== null &&
        typeof onlyFansInfo.videos === "string" &&
        onlyFansInfo.videos !== ""
      ) {
        user.onlyFansInfo.videos = onlyFansInfo.videos;
      }
    }

    // console.log(onlyFansInfo);

    // console.log(profileImg);

    // if (
    //   profileImg === undefined ||
    //   profileImg === null ||
    //   profileImg.trim() === ""
    // ) {
    //   user.profileImg = profileImg;
    // } else {
    //   user.profileImg = defaultProfileImg;
    // }

    if (profileImg && profileImg.trim() !== "") {
      user.profileImg = profileImg;
    }

    if (userName !== undefined && userName !== null && userName !== "")
      user.userName = userName;

    if (name !== undefined && name !== null && name !== "") user.name = name;
    if (email !== undefined && email !== null && email !== "")
      user.email = email;
    if (password !== undefined && password !== null && password !== "")
      user.password = password;

    if (
      identity !== undefined &&
      identity !== null &&
      identity !== "" &&
      identity !== "Select Identity"
    )
      user.identity = identity;

    if (typeof age === "number" && !isNaN(age)) user.age = age;

    // console.log(age);

    if (
      nationality !== undefined &&
      nationality !== null &&
      nationality !== "" &&
      nationality !== "Select Nationality"
    )
      user.nationality = nationality;

    if (
      eyeColor !== undefined &&
      eyeColor !== null &&
      eyeColor !== "" &&
      eyeColor !== "Select Color"
    )
      user.eyeColor = eyeColor;

    if (
      hairColor !== undefined &&
      hairColor !== null &&
      hairColor !== "" &&
      hairColor !== "Select Color"
    )
      user.hairColor = hairColor;

    if (
      height !== undefined &&
      height !== null &&
      height !== "" &&
      height !== "Select Height"
    )
      user.height = height;

    await user.save();

    res
      .status(200)
      .json({ success: true, message: "User updated successfully", user });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getOnlyfansInfo = async (req, res) => {
  const { url } = req.body;

  if (!url || !url.startsWith("https://onlyfans.com/")) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid OnlyFans URL." });
  }

  const username = url.split("/").pop().trim();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    const profileUrl = `https://onlyfans.com/${username}`;
    await page.goto(profileUrl, { waitUntil: "domcontentloaded" });

    await page.waitForTimeout(3000);

    const name = await page
      .locator("h1, h2, .b-name, .g-user-name")
      .first()
      .textContent()
      .catch(() => null);

    const bio = await page
      .locator(
        '.b-user-info__text, .b-about__text, .g-user-description, .about, [class*="bio"]'
      )
      .first()
      .textContent()
      .catch(() => null);

    let profileImg = null;

    // Click avatar to open the full-size image
    const avatarClickable = await page.$(
      ".g-avatar img, .b-avatar img, .avatar img"
    );
    if (avatarClickable) {
      await avatarClickable.click();
      await page
        .waitForSelector(".pswp__img img", { timeout: 5000 })
        .catch(() => {});

      profileImg = await page.evaluate(() => {
        const imgEl = document.querySelector(".pswp__img img");
        return imgEl ? imgEl.src : null;
      });
    }

    // Fallback if full-size not loaded
    if (!profileImg) {
      profileImg = await page.evaluate(() => {
        const img = document.querySelector(
          ".g-avatar img, .b-avatar img, .avatar img"
        );
        if (!img) return null;

        if (img.srcset) {
          const candidates = img.srcset.split(",").map((s) => s.trim());
          return candidates[candidates.length - 1].split(" ")[0];
        }

        return img.src;
      });
    }

    const mediaStats = await page.$$eval(
      "button.b-profile__sections__item, button.b-profile__sections__link",
      (buttons) => {
        const result = { photos: null, videos: null, reacts: null };

        buttons.forEach((btn) => {
          const icon = btn.querySelector("svg[data-icon-name]");
          const countEl = btn.querySelector(".b-profile__sections__count");

          if (!icon || !countEl) return;

          const iconName = icon.getAttribute("data-icon-name");
          const countText = countEl.innerText.trim().toLowerCase();
          let count = 0;

          // Convert text like '1.72M', '1.0K', '270' to numbers
          if (countText.endsWith("k")) {
            count = parseFloat(countText.replace("k", "")) * 1000;
          } else if (countText.endsWith("m")) {
            count = parseFloat(countText.replace("m", "")) * 1000000;
          } else {
            count = parseInt(countText.replace(/[^\d]/g, ""), 10);
          }

          switch (iconName) {
            case "icon-image":
              result.photos = count;
              break;
            case "icon-video":
              result.videos = count;
              break;
            case "icon-like":
              result.reacts = count;
              break;
          }
        });

        return result;
      }
    );

    // console.log(mediaStats);

    await browser.close();

    return res.status(200).json({
      success: true,
      data: {
        username,
        name: name?.trim() || null,
        bio: bio?.trim() || null,
        profileImg: profileImg || null,
        photos: mediaStats.photos,
        videos: mediaStats.videos,
        reacts: mediaStats.reacts,
      },
    });
  } catch (error) {
    console.error("OnlyFans automation error:", error);
    await browser.close();
    return res
      .status(500)
      .json({ success: false, message: "Failed to scrape OnlyFans profile." });
  }
};

export const addUserByUrl = async (req, res) => {
  const { urls, country } = req.body;

  if (!Array.isArray(urls) || urls.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide an array of OnlyFans URLs.",
    });
  }

  if (urls.length > 5) {
    return res.status(400).json({
      success: false,
      message: "Maximum 5 URLs allowed per request.",
    });
  }

  let browser;
  let context;

  try {
    browser = await chromium.launch({ 
      headless: true,
      timeout: 30000
    });
    context = await browser.newContext();

    const results = [];

    for (const url of urls) {
      if (!url || !url.startsWith("https://onlyfans.com/")) {
        results.push({ url, error: "Invalid URL format." });
        continue;
      }

      const username = url.split("/").pop().trim();
      let page;

      try {
        page = await context.newPage();
        const profileUrl = `https://onlyfans.com/${username}`;

        await page.goto(profileUrl, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(3000);

        const name = await page
          .locator("h1, h2, .b-name, .g-user-name")
          .first()
          .textContent()
          .catch(() => null);

        const bio = await page
          .locator(
            '.b-user-info__text, .b-about__text, .g-user-description, .about, [class*="bio"]'
          )
          .first()
          .textContent()
          .catch(() => null);

        let profileImg = null;

        const avatarClickable = await page.$(
          ".g-avatar img, .b-avatar img, .avatar img"
        );
        if (avatarClickable) {
          await avatarClickable.click();
          await page
            .waitForSelector(".pswp__img img", { timeout: 5000 })
            .catch(() => {});
          profileImg = await page.evaluate(() => {
            const imgEl = document.querySelector(".pswp__img img");
            return imgEl ? imgEl.src : null;
          });
        }

        if (!profileImg) {
          profileImg = await page.evaluate(() => {
            const img = document.querySelector(
              ".g-avatar img, .b-avatar img, .avatar img"
            );
            if (!img) return null;
            if (img.srcset) {
              const candidates = img.srcset.split(",").map((s) => s.trim());
              return candidates[candidates.length - 1].split(" ")[0];
            }
            return img.src;
          });
        }

        const mediaStats = await page.$$eval(
          "button.b-profile__sections__item, button.b-profile__sections__link",
          (buttons) => {
            const result = { photos: null, videos: null, reacts: null };

            buttons.forEach((btn) => {
              const icon = btn.querySelector("svg[data-icon-name]");
              const countEl = btn.querySelector(".b-profile__sections__count");

              if (!icon || !countEl) return;

              const iconName = icon.getAttribute("data-icon-name");
              const countText = countEl.innerText.trim().toLowerCase();
              let count = 0;

              if (countText.endsWith("k")) {
                count = parseFloat(countText.replace("k", "")) * 1000;
              } else if (countText.endsWith("m")) {
                count = parseFloat(countText.replace("m", "")) * 1000000;
              } else {
                count = parseInt(countText.replace(/[^\d]/g, ""), 10);
              }

              switch (iconName) {
                case "icon-image":
                  result.photos = count;
                  break;
                case "icon-video":
                  result.videos = count;
                  break;
                case "icon-like":
                  result.reacts = count;
                  break;
              }
            });

            return result;
          }
        );

        await User.create({
          name: name?.trim() || "",
          userName: username,
          profileImg: profileImg || "",
          description: bio?.trim() || "",
          onlyFansInfo: {
            video: mediaStats.videos || 0,
            img: mediaStats.photos || 0,
            react: mediaStats.reacts || 0,
          },
          isApproved: true,
          nationality: country === "Others" ? "" : country || "",
        });

        results.push({ url, status: "created" });
      } catch (err) {
        console.error("Scraping error for", url, err);
        results.push({ url, error: "Scraping failed." });
      } finally {
        if (page) {
          await page.close();
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "Users created",
      summary: results,
    });
  } catch (err) {
    console.error("Scraping batch error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong." });
  } finally {
    if (context) {
      await context.close();
    }
    if (browser) {
      await browser.close();
    }
  }
};
