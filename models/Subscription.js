
const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    currency: {
      type: String,
      required: true,
      default: "NGN"
    },

    billingCycle: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true
    },

    startDate: {
      type: Date,
      required: true,
      default: Date.now
    },

    endDate: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ["active", "cancelled", "expired"],
      default: "active"
    },

    autoRenew: {
      type: Boolean,
      default: false
    },

    renewalCount: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

// Prevent a user from having more than one active subscription
subscriptionSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" }
  }
);

// Improve subscription status and expiry searches
subscriptionSchema.index({ user: 1, status: 1 });
subscriptionSchema.index({ endDate: 1, status: 1 });

module.exports = mongoose.model(
  "Subscription",
  subscriptionSchema
);
