import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    title: {
      type: String
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planDuration: {
      type: Number,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    paymentDate: {
      type: String,
      required: true
    },
    paymentId: {
      type: String,
    },
    subscriptionId: {
      type: String,
      required: true
    },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1 });
transactionSchema.index({ subscriptionId: 1 });
transactionSchema.index({ paymentDate: -1 });

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;
