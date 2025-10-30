import { stripe } from "../index.js";
import Transaction from "../models/transaction.model.js";
import User from "../models/user.model.js";

export const createPaymentIntent = async (req, res) => {
  const { amount } = req.body;
  const { userId } = req.params;
  console.log(userId);

  try {
    if (!amount) {
      return res.status(400).send({
        success: false,
        message: "Amount is required",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Something went wrong",
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100,
      currency: "nok",
      payment_method_types: ["card"],
      capture_method: "automatic",
      transfer_group: `user_${userId}`,
    });

    console.log("createintent", paymentIntent.id);
    user.paymentIntentId = paymentIntent.id;

    await user.save();

    res.status(200).send({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.log("Error in createPaymentIntent controller: ", error);
    res.status(500).send({
      success: false,
      message: "Server error when creating payment intent",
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
    identity,
    age,
    nationality,
    eyeColor,
    hairColor,
    height,
    onlyFansInfo,
  } = req.body;

  // const defaultProfileImg =
  //   "https://res.cloudinary.com/ddlwhkn3b/image/upload/v1748289152/SIDESONE/blank-profile-picture-973460_960_720-removebg-preview_nzqjpg.png";

  // console.log(onlyFansInfo);

  try {
    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .send({ success: false, message: "User not found" });

    // ✅ ADD STRING LENGTH VALIDATION
    if (description !== undefined && description !== null && description !== "") {
      if (description.length > 1000) {
        return res.status(400).json({
          success: false,
          message: "Description too long (max 1000 characters)"
        });
      }
      user.description = description;
    }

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

      // ✅ ADD CRITICAL ARRAY SIZE LIMIT
      if (
        onlyFansInfo.imgs !== undefined &&
        onlyFansInfo.imgs !== null &&
        Array.isArray(onlyFansInfo.imgs)
      ) {
        if (onlyFansInfo.imgs.length > 50) {
          return res.status(400).json({
            success: false,
            message: "Maximum 50 images allowed"
          });
        }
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

    // ✅ ADD STRING LENGTH VALIDATION FOR USERNAME
    if (userName !== undefined && userName !== null && userName !== "") {
      if (userName.length > 50) {
        return res.status(400).json({
          success: false,
          message: "Username too long (max 50 characters)"
        });
      }
      user.userName = userName;
    }

    // ✅ ADD STRING LENGTH VALIDATION FOR NAME
    if (name !== undefined && name !== null && name !== "") {
      if (name.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Name too long (max 100 characters)"
        });
      }
      user.name = name;
    }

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

export const changeEmail = async (req, res) => {
  try {
    const { password, newEmail, confirmEmail } = req.body;
    const userId = req.params.userId;

    if (req.user?.id.toString() !== req.params.userId) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized: You can only modify your own account",
      });
    }

    if (!password || !newEmail || !confirmEmail) {
      return res
        .status(400)
        .send({ success: false, message: "All fields are required." });
    }

    if (newEmail !== confirmEmail) {
      return res
        .status(400)
        .send({ success: false, message: "Emails do not match." });
    }

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .send({ success: false, message: "User not found." });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .send({ success: false, message: "Incorrect password." });
    }

    user.email = newEmail;
    await user.save();

    res
      .status(200)
      .send({ success: true, message: "Email updated successfully." });
  } catch (error) {
    res
      .status(500)
      .send({ success: false, message: "Server error.", error: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;
    const userId = req.params.userId;

    if (req.user?.id.toString() !== req.params.userId) {
      return res.status(403).send({
        success: false,
        message: "Unauthorized: You can only modify your own account",
      });
    }

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res
        .status(400)
        .send({ success: false, message: "All fields are required." });
    }

    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .send({ success: false, message: "Passwords do not match." });
    }

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .send({ success: false, message: "User not found." });

    const isMatch = await user.matchPassword(oldPassword);
    if (!isMatch) {
      return res
        .status(401)
        .send({ success: false, message: "Incorrect current password." });
    }

    user.password = newPassword;
    await user.save(); // triggers pre-save hook for hashing

    res
      .status(200)
      .send({ success: true, message: "Password updated successfully." });
  } catch (error) {
    res
      .status(500)
      .send({ success: false, message: "Server error.", error: error.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const filter = { isApproved: true, role: "User" };

    const excludedNationalities = [
      "Norway",
      "Sweden",
      "Denmark",
      "Finland",
      "Iceland",
    ];

    if (
      req.query.nationality &&
      req.query.nationality !== "Other" &&
      req.query.nationality !== "View All"
    ) {
      filter.nationality = req.query.nationality;
    } else if (req.query.nationality === "Other") {
      filter.nationality = { $nin: excludedNationalities };
    }

    if (req.query.identity) {
      const identities = Array.isArray(req.query.identity)
        ? req.query.identity
        : [req.query.identity];

      const validIdentities = identities.filter((i) => i !== "Other");

      if (validIdentities.length > 0) {
        filter.identity = { $in: validIdentities };
      }
    }

    const minAgeRaw = req.query.minAge;
    const maxAgeRaw = req.query.maxAge;

    const minAge =
      minAgeRaw !== undefined && minAgeRaw !== null && minAgeRaw !== ""
        ? parseInt(minAgeRaw)
        : NaN;
    const maxAge =
      maxAgeRaw !== undefined && maxAgeRaw !== null && maxAgeRaw !== ""
        ? parseInt(maxAgeRaw)
        : NaN;

    if (!isNaN(minAge) || !isNaN(maxAge)) {
      const ageConditions = {};
      if (!isNaN(minAge)) ageConditions.$gte = minAge;
      if (!isNaN(maxAge)) ageConditions.$lte = maxAge;

      filter.$or = [
        { age: ageConditions },
        { age: { $exists: false } },
        { age: null },
      ];
    }

    const search = req.query.search;
    if (search && search.trim() !== "") {
      filter.$text = { $search: search.trim() };
    }

    if (req.query.eyeColors) {
      const colors = Array.isArray(req.query.eyeColors)
        ? req.query.eyeColors
        : [req.query.eyeColors];
      filter.eyeColor = { $in: colors };
    }

    if (req.query.hairColors) {
      const hairs = Array.isArray(req.query.hairColors)
        ? req.query.hairColors
        : [req.query.hairColors];
      filter.hairColor = { $in: hairs };
    }

    if (req.query.heights) {
      const heights = Array.isArray(req.query.heights)
        ? req.query.heights
        : [req.query.heights];
      filter.height = { $in: heights };
    }

    const totalUsers = await User.countDocuments(filter);

    const selectFields = 'name userName profileImg age nationality eyeColor hairColor height onlyFansInfo.img onlyFansInfo.video onlyFansInfo.react view react isPlanActive createdAt';

    let users = [];
    const sortBy = req.query.sortBy && req.query.sortBy.trim();

    if (!sortBy || sortBy === "Sort By") {
      const totalCount = await User.countDocuments(filter);
      const randomSkip = Math.floor(Math.random() * Math.max(0, totalCount - limit));

      users = await User.find(filter)
        .select(selectFields)
        .sort({ isPlanActive: -1 })
        .skip(randomSkip)
        .limit(limit);
    } else if (sortBy === "Most Popular Today") {
      users = await User.find(filter)
        .select(selectFields)
        .skip(skip)
        .limit(limit)
        .sort({ view: -1, react: -1 });
    } else {
      let sortQuery = { isPlanActive: -1, createdAt: -1 };

      if (sortBy === "Newest Profile") {
        sortQuery = { createdAt: -1 };
      } else if (sortBy === "Oldest Profiles") {
        sortQuery = { createdAt: 1 };
      } else if (sortBy === "Most Liked") {
        sortQuery = { "onlyFansInfo.react": -1 };
      } else if (sortBy === "Most Videos") {
        sortQuery = { "onlyFansInfo.video": -1 };
      } else if (sortBy === "Most Pictures") {
        sortQuery = { "onlyFansInfo.img": -1 };
      }

      users = await User.find(filter)
        .select(selectFields)
        .skip(skip)
        .limit(limit)
        .sort(sortQuery);
    }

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

export const cancelMembership = async (req, res) => {
  const { userId } = req.params;

  if (req.user.id !== userId) {
    return res.status(403).send({
      success: false,
      message: "Not authorized to cancel this membership.",
    });
  }
  try {
    const user = await User.findById(userId).select('subscriptionId');
    if (!user) {
      return res
        .status(404)
        .send({ success: false, message: "User not found." });
    }

    if (user.subscriptionId) {
      // await stripe.subscriptions.del(user.subscriptionId);
      const updatedSubscription = await stripe.subscriptions.update(
        user.subscriptionId,
        {
          cancel_at_period_end: true,
        }
      );

      if (!updatedSubscription) {
        return res
          .status(400)
          .send({ success: false, message: "Failed to cancel subscription" });
      }
      if (process.env.NODE_ENV === 'development') {
        console.log("Subscription updated:", updatedSubscription.id);
      }
    }

    user.isPlanActive = false;
    user.paymentIntentId = null;
    user.subscriptionId = null;
    user.planDuration = 0;
    
    const updatedUser = await user.save();

    res.status(200).send({
      success: true,
      message: "Membership cancelled successfully.",
      // user: updatedUser,
    });
  } catch (error) {
    console.error("Cancel membership error:", error.message);

    res.status(500).send({ success: false, message: "Server error.", error: error.message });
  }
};

export const createSubscription = async (req, res) => {
  const { userId } = req.params;
  const { paymentMethodId, priceId, planDuration } = req.body;

  // ✅ DEBUG #1 - REQUEST DATA
  console.log("=== SUBSCRIPTION REQUEST DEBUG ===");
  console.log("Request body:", { paymentMethodId, priceId, planDuration });
  console.log("User ID from params:", userId);
  console.log("Full request body:", req.body);
  console.log("Request headers authorization:", req.headers.authorization);

  console.log("Creating subscription for user:", userId);

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    // ✅ DEBUG #2 - USER DATA
    console.log("=== USER DEBUG ===");
    console.log("User found:", user.email);
    console.log("User stripe customer ID:", user.stripeCustomerId);
    console.log("User approved:", user.isApproved);

    const priceMap = {
      7: 490,
      30: 990,
      90: 2490,
      180: 4990,
    };

    const resolvedPrice = priceMap[planDuration] || 0;

    // ✅ DEBUG #3 - PRICE CALCULATION
    console.log("=== PRICE DEBUG ===");
    console.log("Plan duration:", planDuration);
    console.log("Resolved price:", resolvedPrice);
    console.log("Price ID:", priceId);

    // Create customer if not exists
    if (!user.stripeCustomerId) {
      console.log("=== CREATING NEW STRIPE CUSTOMER ===");
      
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.userName,
        metadata: { userId },
      });
      
      // ✅ DEBUG #4 - CUSTOMER CREATION
      console.log("New customer created:", customer.id);
      console.log("Customer object:", JSON.stringify(customer, null, 2));
      
      user.stripeCustomerId = customer.id;
      await user.save();
    } else {
      // ✅ DEBUG #5 - EXISTING CUSTOMER
      console.log("=== USING EXISTING STRIPE CUSTOMER ===");
      console.log("Existing customer ID:", user.stripeCustomerId);
    }

    // ✅ DEBUG #6 - BEFORE PAYMENT METHOD ATTACHMENT
    console.log("=== ATTACHING PAYMENT METHOD ===");
    console.log("Payment Method ID to attach:", paymentMethodId);
    console.log("Customer ID:", user.stripeCustomerId);

    // ✅ ATTACH PAYMENT METHOD TO CUSTOMER
    const attachResult = await stripe.paymentMethods.attach(paymentMethodId, {
      customer: user.stripeCustomerId,
    });

    // ✅ DEBUG #7 - PAYMENT METHOD ATTACHMENT RESULT
    console.log("Payment method attached:", attachResult.id);
    console.log("Attachment result:", JSON.stringify(attachResult, null, 2));

    // ✅ SET AS DEFAULT PAYMENT METHOD
    const updateResult = await stripe.customers.update(user.stripeCustomerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId,
      },
    });

    // ✅ DEBUG #8 - CUSTOMER UPDATE RESULT
    console.log("Customer updated with default payment method");
    console.log("Update result:", JSON.stringify(updateResult.invoice_settings, null, 2));

    // ✅ DEBUG #9 - BEFORE SUBSCRIPTION CREATION
    console.log("=== CREATING SUBSCRIPTION ===");
    console.log("Customer ID:", user.stripeCustomerId);
    console.log("Price ID:", priceId);
    console.log("Payment Method ID:", paymentMethodId);

    // Create subscription with metadata
    const subscription = await stripe.subscriptions.create({
      customer: user.stripeCustomerId,
      items: [{ price: priceId }],
      default_payment_method: paymentMethodId,
      expand: ["latest_invoice.payment_intent"],
      metadata: {
        userId: userId,
        planDuration: planDuration.toString(),
        planPrice: resolvedPrice.toString()
      }
    });

    // ✅ DEBUG #10 - SUBSCRIPTION CREATION RESULT
    console.log("=== SUBSCRIPTION CREATED ===");
    console.log("Subscription ID:", subscription.id);
    console.log("Subscription status:", subscription.status);
    console.log("Latest invoice ID:", subscription.latest_invoice?.id);
    console.log("Latest invoice status:", subscription.latest_invoice?.status);
    console.log("Latest invoice object:", JSON.stringify(subscription.latest_invoice, null, 2));

    let paymentIntent = subscription.latest_invoice?.payment_intent;
    let clientSecret = paymentIntent?.client_secret || null;

    // ✅ MANUAL PAYMENT INTENT CREATION FIX
    if (!paymentIntent && subscription.latest_invoice) {
      console.log("=== CREATING MANUAL PAYMENT INTENT ===");
      console.log("No payment intent found, creating manual payment intent for invoice");
      
      const invoice = subscription.latest_invoice;
      
      if (invoice.status === 'open' && invoice.amount_due > 0) {
        console.log("Invoice is open with amount due:", invoice.amount_due);
        
        const manualPaymentIntent = await stripe.paymentIntents.create({
          amount: invoice.amount_due,
          currency: invoice.currency,
          customer: user.stripeCustomerId,
          payment_method: paymentMethodId,
          confirmation_method: 'automatic',
          metadata: {
            invoice_id: invoice.id,
            subscription_id: subscription.id,
            user_id: userId,
            plan_duration: planDuration.toString()
          }
        });
        
        console.log("Manual payment intent created:", manualPaymentIntent.id);
        console.log("Manual payment intent status:", manualPaymentIntent.status);
        console.log("Manual payment intent object:", JSON.stringify(manualPaymentIntent, null, 2));
        
        paymentIntent = manualPaymentIntent;
        clientSecret = manualPaymentIntent.client_secret;
      }
    }

    // ✅ DEBUG #11 - PAYMENT INTENT EXTRACTION
    console.log("=== PAYMENT INTENT DEBUG ===");
    console.log("Payment Intent ID:", paymentIntent?.id);
    console.log("Payment Intent Status:", paymentIntent?.status);
    console.log("Payment Intent object:", JSON.stringify(paymentIntent, null, 2));
    console.log("Client Secret:", clientSecret);

    console.log("Payment Intent Status:", paymentIntent?.status);

    // Handle different payment statuses
    if (paymentIntent?.status === "succeeded") {
      // ✅ Payment completed successfully - activate plan immediately
      console.log("=== PAYMENT SUCCEEDED - ACTIVATING PLAN ===");
      
      user.subscriptionId = subscription.id;
      user.isPlanActive = true;
      user.planDuration = planDuration;
      user.planStartDate = new Date();

      const transaction = await Transaction.create({
        userId: userId,
        planDuration: Number(planDuration),
        price: resolvedPrice,
        paymentDate: new Date().toISOString(),
        subscriptionId: subscription.id,
      });

      user.purchases.push(transaction._id);
      await user.save();

      console.log("✅ Payment succeeded - Plan activated");
      console.log("Transaction created:", transaction._id);

      return res.status(200).json({
        success: true,
        subscriptionId: subscription.id,
        requiresConfirmation: false,
        user,
        message: "Subscription created successfully"
      });

    } else if (paymentIntent?.status === "requires_action" || paymentIntent?.status === "requires_source_action") {
      // ✅ 3D Secure authentication required - DON'T activate plan yet
      console.log("🔐 Payment requires 3D Secure confirmation");
      console.log("=== RETURNING 3D SECURE RESPONSE ===");
      console.log("Client Secret for 3D Secure:", clientSecret);

      return res.status(200).json({
        success: true,
        subscriptionId: subscription.id,
        clientSecret,
        requiresConfirmation: true,
        message: "Payment requires 3D Secure authentication"
      });

    } else if (paymentIntent?.status === "requires_confirmation") {
      // ✅ NEW: Payment requires frontend confirmation - DON'T activate plan yet
      console.log("🔐 Payment requires frontend confirmation");
      console.log("=== RETURNING CONFIRMATION RESPONSE ===");
      console.log("Client Secret for confirmation:", clientSecret);

      return res.status(200).json({
        success: true,
        subscriptionId: subscription.id,
        clientSecret,
        requiresConfirmation: true,
        message: "Payment requires confirmation"
      });

    } else if (paymentIntent?.status === "requires_payment_method") {
      // ❌ Payment method failed
      console.log("❌ Payment method failed");
      console.log("=== PAYMENT METHOD DECLINED ===");

      return res.status(400).json({
        success: false,
        message: "Payment method was declined. Please try a different card."
      });

    } else {
      // ❌ Other payment failures
      console.log("❌ Payment failed with status:", paymentIntent?.status);
      console.log("=== UNKNOWN PAYMENT STATUS ===");
      console.log("Full payment intent:", JSON.stringify(paymentIntent, null, 2));

      return res.status(400).json({
        success: false,
        message: "Payment failed. Please try again."
      });
    }

  } catch (error) {
    console.error("=== CREATE SUBSCRIPTION ERROR ===");
    console.error("Error type:", error.type);
    console.error("Error message:", error.message);
    console.error("Full error:", JSON.stringify(error, null, 2));
    console.error("Error stack:", error.stack);
    
    // Handle specific Stripe errors
    if (error.type === 'StripeCardError') {
      console.log("=== STRIPE CARD ERROR ===");
      return res.status(400).json({
        success: false,
        message: error.message || "Your card was declined."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating subscription."
    });
  }
};
