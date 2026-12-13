
const Subscription = require("../models/Subscription");
const Plan = require("../models/Plan");

// @desc    Subscribe to a plan
// @route   POST /api/subscriptions
// @access  Private
const createSubscription = async (req, res) => {
  try {
    const { planId, autoRenew } = req.body;

    // Check whether plan ID was provided
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: "Please provide a plan ID.",
        data: null
      });
    }

    // Find an active plan
    const plan = await Plan.findOne({
      _id: planId,
      isActive: true
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Active plan not found.",
        data: null
      });
    }

    // Check for an existing active subscription
    const existingSubscription = await Subscription.findOne({
      user: req.user.id,
      status: "active"
    });

    if (existingSubscription) {
      return res.status(409).json({
        success: false,
        message: "You already have an active subscription.",
        data: null
      });
    }

    // Set subscription start and end dates
    const startDate = new Date();
    const endDate = new Date(startDate);

   if (plan.billingCycle === "monthly") {
  endDate.setMonth(endDate.getMonth() + 1);
} else if (plan.billingCycle === "yearly") {
  endDate.setFullYear(endDate.getFullYear() + 1);
} else {
  return res.status(400).json({
    success: false,
    message: "Invalid plan billing cycle.",
    data: null
  });
}

    // Create subscription
    const subscription = await Subscription.create({
      user: req.user.id,
      plan: plan._id,
      price: plan.price,
      currency: plan.currency,
      billingCycle: plan.billingCycle,
      startDate,
      endDate,
      autoRenew: autoRenew === true
    });

    return res.status(201).json({
      success: true,
      message: "Subscription created successfully.",
      data: {
        subscription
      }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid plan ID.",
        data: null
      });
    }

    console.error("Create subscription error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while creating subscription.",
      data: null
    });
  }
};


// @desc    Get logged-in user's subscription
// @route   GET /api/subscriptions/my
// @access  Private
const getMySubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.user.id
    })
      .populate("plan", "name description price currency billingCycle features")
      .sort({ createdAt: -1 });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "No subscription found for this user.",
        data: null
      });
    }

    // Mark subscription as expired if its end date has passed
    if (
      subscription.status === "active" &&
      subscription.endDate <= new Date()
    ) {
      subscription.status = "expired";
      await subscription.save();
    }

    return res.status(200).json({
      success: true,
      message: "Your subscription retrieved successfully.",
      data: {
        subscription
      }
    });
  } catch (error) {
    console.error("Get subscription error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving subscription.",
      data: null
    });
  }
};


 // @desc    Cancel user's active subscription
// @route   PATCH /api/subscriptions/:id/cancel
// @access  Private
const cancelSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
        data: null
      });
    }

    if (subscription.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active subscriptions can be cancelled.",
        data: null
      });
    }

    subscription.status = "cancelled";
    subscription.autoRenew = false;

    await subscription.save();

    return res.status(200).json({
      success: true,
      message: "Subscription cancelled successfully.",
      data: {
        subscription
      }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
        data: null
      });
    }

    console.error("Cancel subscription error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while cancelling subscription.",
      data: null
    });
  }
};


 // @desc    Renew a subscription
// @route   POST /api/subscriptions/:id/renew
// @access  Private

const renewSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
        data: null
      });
    }

    if (subscription.status === "active") {
      return res.status(400).json({
        success: false,
        message: "This subscription is still active. It cannot be renewed yet.",
        data: null
      });
    }

    if (!["cancelled", "expired"].includes(subscription.status)) {
      return res.status(400).json({
        success: false,
        message: "This subscription cannot be renewed.",
        data: null
      });
    }

    // Prevent another active subscription
    const existingSubscription = await Subscription.findOne({
      user: req.user.id,
      status: "active",
      _id: { $ne: subscription._id }
    });

    if (existingSubscription) {
      return res.status(409).json({
        success: false,
        message: "You already have another active subscription.",
        data: null
      });
    }

    // Find the subscription plan
    const plan = await Plan.findById(subscription.plan);

    if (!plan || !plan.isActive) {
      return res.status(400).json({
        success: false,
        message: "The subscription plan is no longer available.",
        data: null
      });
    }

    const now = new Date();
    const endDate = new Date(now);

    // Calculate renewal period using the current plan
    if (plan.billingCycle === "monthly") {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    subscription.startDate = now;
    subscription.endDate = endDate;
    subscription.status = "active";
    subscription.price = plan.price;
    subscription.currency = plan.currency;
    subscription.billingCycle = plan.billingCycle;
    subscription.autoRenew = false;
    subscription.renewalCount += 1;

    await subscription.save();

    return res.status(200).json({
      success: true,
      message: "Subscription renewed successfully.",
      data: {
        subscription
      }
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
        data: null
      });
    }

    console.error("Renew subscription error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while renewing subscription.",
      data: null
    });
  }
};



// @desc    Get all subscriptions
// @route   GET /api/subscriptions
// @access  Admin only
const getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate("user", "fullName email role")
      .populate(
        "plan",
        "name description price currency billingCycle"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "All subscriptions retrieved successfully.",
      data: {
        count: subscriptions.length,
        subscriptions
      }
    });
  } catch (error) {
    console.error("Get all subscriptions error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while retrieving subscriptions.",
      data: null
    });
  }
};


module.exports = {
  createSubscription,
  getMySubscription,
  cancelSubscription,
  renewSubscription,
  getAllSubscriptions
};