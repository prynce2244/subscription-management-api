
const express = require("express");
const { body, param } = require("express-validator");

const {
  createPlan,
  getAllPlans,
  getPlanById,
  updatePlan,
  deactivatePlan
} = require("../controllers/planController");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

// Reusable plan validation rules
const planValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Plan name is required")
    .bail()
    .isLength({ min: 2, max: 100 })
    .withMessage("Plan name must be between 2 and 100 characters"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Plan description is required"),

  body("price")
    .notEmpty()
    .withMessage("Plan price is required")
    .bail()
    .isFloat({ min: 0 })
    .withMessage("Plan price must be a non-negative number"),

  body("billingCycle")
    .isIn(["monthly", "yearly"])
    .withMessage("Billing cycle must be monthly or yearly"),

  body("features")
    .optional()
    .isArray()
    .withMessage("Features must be an array of strings"),

  body("features.*")
    .optional()
    .isString()
    .withMessage("Each feature must be a string")
];

/**
 * @swagger
 * tags:
 *   name: Plans
 *   description: Subscription plan management
 */

/**
 * @swagger
 * /api/plans:
 *   get:
 *     summary: Get all active subscription plans
 *     tags: [Plans]
 *     responses:
 *       200:
 *         description: Plans retrieved successfully
 */
router.get("/", getAllPlans);

/**
 * @swagger
 * /api/plans/{id}:
 *   get:
 *     summary: Get an active plan by ID
 *     tags: [Plans]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB plan ID
 *     responses:
 *       200:
 *         description: Plan retrieved successfully
 *       400:
 *         description: Invalid plan ID
 *       404:
 *         description: Plan not found
 */
router.get(
  "/:id",
  param("id").isMongoId().withMessage("Invalid plan ID"),
  validateRequest,
  getPlanById
);

/**
 * @swagger
 * /api/plans:
 *   post:
 *     summary: Create a subscription plan
 *     tags: [Plans]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - price
 *               - billingCycle
 *             properties:
 *               name:
 *                 type: string
 *                 example: Premium Plan
 *               description:
 *                 type: string
 *                 example: Premium subscription access
 *               price:
 *                 type: number
 *                 example: 20000
 *               currency:
 *                 type: string
 *                 example: NGN
 *               billingCycle:
 *                 type: string
 *                 enum: [monthly, yearly]
 *                 example: monthly
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Priority support", "Unlimited access"]
 *     responses:
 *       201:
 *         description: Plan created successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin privileges required
 *       409:
 *         description: Plan already exists
 */
router.post(
  "/",
  protect,
  requireAdmin,
  planValidation,
  validateRequest,
  createPlan
);

/**
 * @swagger
 * /api/plans/{id}:
 *   put:
 *     summary: Update a subscription plan
 *     tags: [Plans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB plan ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - price
 *               - billingCycle
 *             properties:
 *               name:
 *                 type: string
 *                 example: Premium Plan
 *               description:
 *                 type: string
 *                 example: Updated premium subscription access
 *               price:
 *                 type: number
 *                 example: 25000
 *               billingCycle:
 *                 type: string
 *                 enum: [monthly, yearly]
 *                 example: monthly
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Plan updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin privileges required
 *       404:
 *         description: Plan not found
 */
router.put(
  "/:id",
  protect,
  requireAdmin,
  param("id").isMongoId().withMessage("Invalid plan ID"),
  planValidation,
  validateRequest,
  updatePlan
);

/**
 * @swagger
 * /api/plans/{id}/deactivate:
 *   patch:
 *     summary: Deactivate a subscription plan
 *     tags: [Plans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB plan ID
 *     responses:
 *       200:
 *         description: Plan deactivated successfully
 *       400:
 *         description: Invalid plan ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin privileges required
 *       404:
 *         description: Plan not found
 */
router.patch(
  "/:id/deactivate",
  protect,
  requireAdmin,
  param("id").isMongoId().withMessage("Invalid plan ID"),
  validateRequest,
  deactivatePlan
);

module.exports = router;
