import mongoose from "mongoose";
import User from "../models/user.model.js";
import Transaction from "../models/transaction.model.js";
import { stripe } from "../index.js";

export const getUser = async (req, res) => {
  const userId = req.params.userId;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({
      success: false,
      message: "Valid userId is required",
    });
  }

  try {
    const user = await User.findById(userId).select(
      "-email -password -isPlanActive -planDuration -paymentIntentId"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).send({
      success: true,
      message: "User fetched successfully!!",
      user,
    });
  } catch (error) {
    return res
      .status(500)
      .send({ success: false, message: "Server error.", error: error.message });
  }
};

export const incrementProfileView = async (req, res) => {
  const { userId } = req.params;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { view: 1 } },
      { new: true, select: 'view' }
    );
    if (!updatedUser) {
      return res
        .status(404)
        .send({ success: false, message: "User not found" });
    }

    res.status(200).send({
      success: true,
      message: "View count incremented",
      view: updatedUser.view,
    });
  } catch (error) {
    res
      .status(500)
      .send({ success: false, message: "Error incrementing view", error });
  }
};

export const incrementProfileReact = async (req, res) => {
  const { id, userId } = req.params;

  if (!id || !userId) {
    return res.status(400).send({
      success: false,
      message: "Both 'id' and 'userId' are required.",
    });
  }

  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    return res.status(400).send({
      success: false,
      message: "Invalid MongoDB ID format for 'id' or 'userId'.",
    });
  }

  try {
    const user = await User.findById(userId).select('react reactedUsers');

    if (!user) {
      return res
        .status(404)
        .send({ success: false, message: "User not found" });
    }

    if (user.reactedUsers.includes(id)) {
      return res.status(200).send({
        success: false,
        message: "User already reacted",
        react: user.react,
      });
    }

    if (user.reactedUsers.length >= 1000) {
      user.reactedUsers.shift();
    }

    user.react += 1;
    user.reactedUsers.push(id);
    await user.save();

    return res.status(200).send({
      success: true,
      message: "React count incremented",
      react: user.react,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error incrementing react",
      error: error.message,
    });
  }
};

export const checkUserByEmail = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res
      .status(400)
      .send({ success: false, message: "Email is required." });
  }
  try {
    const user = await User.findOne({ email }).select('_id');

    if (user) {
      return res
        .status(200)
        .send({ success: false, message: "User already exist" });
    } else {
      return res
        .status(200)
        .send({ success: true, message: "User not found." });
    }
  } catch (error) {
    console.error("Error checking user:", error);
    res.status(500).send({ success: false, message: "Server error." });
  }
};

export const incrementOnlyFansVisitorCount = async (req, res) => {
  const { userId } = req.params;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { onlyFansVisitonCount: 1 } },
      { new: true, select: 'onlyFansVisitonCount' }
    );
    if (!updatedUser) {
      return res
        .status(404)
        .send({ success: false, message: "User not found" });
    }

    res.status(200).send({
      success: true,
      message: "onlyfans visitor count incremented",
      onlyFansVisitonCount: updatedUser.onlyFansVisitonCount,
    });
  } catch (error) {
    res
      .status(500)
      .send({ success: false, message: "Error incrementing onlyfans visitor", error });
  }
};

export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  
  if (!sig) {
    console.error('❌ No Stripe signature found');
    return res.status(400).send('No signature');
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body, 
      sig, 
      process.env.STRIPE_WEBHOOK_SECRET
    );
    
    console.log(`✅ Webhook verified: ${event.type}`);
  } catch (error) {
    console.error('❌ Webhook signature verification failed:', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSuccess(event.data.object);
        break;
        
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSuccess(event.data.object);
        break;
        
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
        
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;
        
      case 'customer.subscription.deleted':
        await handleSubscriptionCanceled(event.data.object);
        break;
        
      default:
        console.log(`ℹ️ Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
    
  } catch (error) {
    console.error('❌ Error processing webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

const handlePaymentIntentSuccess = async (paymentIntent) => {
  console.log(`💰 Payment Intent Succeeded: ${paymentIntent.id}`);
  
  try {
    const userId = paymentIntent.metadata.user_id;
    
    if (!userId) {
      console.error(`❌ No user_id in payment intent metadata: ${paymentIntent.id}`);
      return;
    }

    const user = await User.findById(userId).select('isPlanActive planDuration planStartDate subscriptionId purchases');
    
    if (!user) {
      console.error(`❌ User not found for user ID: ${userId}`);
      return;
    }

    const planDuration = parseInt(paymentIntent.metadata.plan_duration);
    const subscriptionId = paymentIntent.metadata.subscription_id;
    const invoiceId = paymentIntent.metadata.invoice_id;
    
    if (!planDuration) {
      console.error(`❌ Invalid plan duration in metadata: ${paymentIntent.metadata.plan_duration}`);
      return;
    }

    const amount = paymentIntent.amount / 100;
    
    console.log(`📋 Payment details: User=${userId}, Duration=${planDuration}, Amount=${amount}, Subscription=${subscriptionId}`);

    user.isPlanActive = true;
    user.planDuration = planDuration;
    user.planStartDate = new Date();
    
    if (subscriptionId) {
      user.subscriptionId = subscriptionId;
    }

    const transaction = await Transaction.create({
      userId: user._id,
      planDuration: planDuration,
      price: amount,
      paymentDate: new Date().toISOString(),
      paymentId: paymentIntent.id,
      subscriptionId: subscriptionId || null,
    });

    if (user.purchases.length >= 100) {
      user.purchases.shift();
    }
    user.purchases.push(transaction._id);
    await user.save();

    console.log(`✅ User plan activated: ${user._id}, Duration: ${planDuration} days, Amount: ${amount}`);
    
  } catch (error) {
    console.error('❌ Error handling payment intent success:', error);
    console.error('Error details:', error.message);
  }
};

const handleInvoicePaymentSuccess = async (invoice) => {
  console.log(`💰 Invoice Payment Succeeded: ${invoice.id}`);
  
  try {
    const subscriptionId = invoice.subscription;
    
    if (!subscriptionId) {
      console.error('❌ No subscription ID in invoice');
      return;
    }

    const user = await User.findOne({ subscriptionId: subscriptionId }).select('isPlanActive planDuration planStartDate subscriptionId purchases');
    
    if (!user) {
      console.error(`❌ User not found for subscription: ${subscriptionId}`);
      return;
    }

    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    
    const planDuration = parseInt(subscription.metadata.planDuration);
    const planPrice = parseInt(subscription.metadata.planPrice);
    
    if (!planDuration || !planPrice) {
      console.error(`❌ Invalid plan details in metadata:`, {
        planDuration: subscription.metadata.planDuration,
        planPrice: subscription.metadata.planPrice
      });
      return;
    }

    console.log(`📋 Plan details from metadata: Duration=${planDuration}, Price=${planPrice}`);

    user.isPlanActive = true;
    user.planDuration = planDuration;
    user.planStartDate = new Date();
    user.subscriptionId = subscriptionId;

    const transaction = await Transaction.create({
      userId: user._id,
      planDuration: planDuration,
      price: planPrice,
      paymentDate: new Date().toISOString(),
      paymentId: invoice.payment_intent,
      subscriptionId: subscriptionId,
    });

    if (user.purchases.length >= 100) {
      user.purchases.shift();
    }
    user.purchases.push(transaction._id);
    await user.save();

    console.log(`✅ Subscription activated: ${user._id}, Duration: ${planDuration} days, Price: ${planPrice}`);
    
  } catch (error) {
    console.error('❌ Error handling invoice payment success:', error);
    console.error('Error details:', error.message);
  }
};

const handlePaymentFailed = async (paymentIntent) => {
  console.log(`❌ Payment Failed: ${paymentIntent.id}`);
  
  try {
    const userId = paymentIntent.metadata.user_id;
    
    if (!userId) {
      console.error(`❌ No user_id in payment intent metadata: ${paymentIntent.id}`);
      return;
    }
    
    const user = await User.findById(userId).select('_id');
    
    if (user) {
      console.log(`🔄 Payment failed for user: ${user._id}`);
    } else {
      console.error(`❌ User not found for failed payment: ${userId}`);
    }
  } catch (error) {
    console.error('❌ Error handling payment failure:', error);
  }
};

const handleInvoicePaymentFailed = async (invoice) => {
  console.log(`❌ Invoice Payment Failed: ${invoice.id}`);
  
  try {
    const subscriptionId = invoice.subscription || 
                          invoice.subscription_id || 
                          invoice.parent?.subscription_details?.subscription;
    
    if (!subscriptionId) {
      console.error('❌ No subscription ID in failed invoice');
      console.error('Invoice object keys:', Object.keys(invoice));
      console.error('Invoice subscription field:', invoice.subscription);
      console.error('Invoice parent subscription:', invoice.parent?.subscription_details?.subscription);
      return;
    }
    
    console.log(`🔍 Processing failed payment for subscription: ${subscriptionId}`);
    
    const user = await User.findOne({ subscriptionId: subscriptionId });
    
    if (user) {
      console.log(`⚠️ Payment failed for subscription: ${subscriptionId}`);
      console.log(`⚠️ User affected: ${user._id} (${user.email})`);
    } else {
      console.error(`❌ User not found for failed subscription: ${subscriptionId}`);
    }
  } catch (error) {
    console.error('❌ Error handling invoice payment failure:', error);
  }
};

const handleSubscriptionCanceled = async (subscription) => {
  console.log(`🚫 Subscription Canceled: ${subscription.id}`);
  
  try {
    const user = await User.findOne({ subscriptionId: subscription.id }).select('isPlanActive subscriptionId planDuration planStartDate');
    
    if (user) {
      user.isPlanActive = false;
      user.subscriptionId = null;
      user.planDuration = 0;
      user.planStartDate = null;
      await user.save();
      
      console.log(`✅ User plan deactivated due to cancellation: ${user._id}`);
    } else {
      console.error(`❌ User not found for canceled subscription: ${subscription.id}`);
    }
  } catch (error) {
    console.error('❌ Error handling subscription cancellation:', error);
  }
};

const getPlanDurationFromAmount = (amount) => {
  const planMap = {
    490: 7,
    990: 30,
    2490: 90,
    4990: 180,
  };
  return planMap[amount] || null;
};

const getPlanDetailsFromPriceId = (priceId) => {
  const priceMap = {
    [process.env.NEXT_PUBLIC_PRICEID_1]: { duration: 7, price: 490 },
    [process.env.NEXT_PUBLIC_PRICEID_2]: { duration: 30, price: 990 },
    [process.env.NEXT_PUBLIC_PRICEID_3]: { duration: 90, price: 2490 },
    [process.env.NEXT_PUBLIC_PRICEID_4]: { duration: 180, price: 4990 },
  };
  return priceMap[priceId] || null;
};
