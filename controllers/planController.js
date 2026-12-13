
const Plan = require("../models/Plan");

// CREATE A NEW PLAN (ADMIN ONLY)
const createPlan = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      currency,
      billingCycle,
      features
    } = req.body;

    if (!name || !description || price === undefined || !billingCycle) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, description, price and billing cycle",
        data: null
      });
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
        data: null
      });
    }

    if (!["monthly", "yearly"].includes(billingCycle)) {
      return res.status(400).json({
        success: false,
        message: "Billing cycle must be monthly or yearly",
        data: null
      });
    }

    const existingPlan = await Plan.findOne({
      name: name.trim()
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "A plan with this name already exists",
        data: null
      });
    }

    const plan = await Plan.create({
      name: name.trim(),
      description: description.trim(),
      price,
      currency: currency || "NGN",
      billingCycle,
      features: Array.isArray(features) ? features : []
    });

    return res.status(201).json({
      success: true,
      message: "Subscription plan created successfully",
      data: { plan }
    });

  } catch (error) {
    console.error("Create plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create subscription plan",
      data: null
    });
  }
};


// GET ALL ACTIVE PLANS (PUBLIC)
const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Subscription plans retrieved successfully",
      data: {
        count: plans.length,
        plans
      }
    });

  } catch (error) {
    console.error("Get plans error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve subscription plans",
      data: null
    });
  }
};


// GET ONE ACTIVE PLAN (PUBLIC)
const getPlanById = async (req, res) => {
  try {
    const plan = await Plan.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription plan retrieved successfully",
      data: { plan }
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID",
        data: null
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve subscription plan",
      data: null
    });
  }
};


// UPDATE A PLAN (ADMIN ONLY)
const updatePlan = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "price",
      "currency",
      "billingCycle",
      "features"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
        data: null
      });
    }

    if (updates.price !== undefined &&
        (typeof updates.price !== "number" ||
         !Number.isFinite(updates.price) ||
         updates.price < 0)) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
        data: null
      });
    }

    if (updates.billingCycle !== undefined &&
        !["monthly", "yearly"].includes(updates.billingCycle)) {
      return res.status(400).json({
        success: false,
        message: "Billing cycle must be monthly or yearly",
        data: null
      });
    }

    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription plan updated successfully",
      data: { plan }
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID",
        data: null
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A plan with this name already exists",
        data: null
      });
    }

    console.error("Update plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update subscription plan",
      data: null
    });
  }
};


// DEACTIVATE A PLAN (ADMIN ONLY)
const deactivatePlan = async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      {
        new: true,
        runValidators: true
      }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found",
        data: null
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription plan deactivated successfully",
      data: { plan }
    });

  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID",
        data: null
      });
    }

    console.error("Deactivate plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate subscription plan",
      data: null
    });
  }
};

module.exports = {
  createPlan,
  getAllPlans,
  getPlanById,
  updatePlan,
  deactivatePlan
};

