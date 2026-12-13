
const express = require("express");
const { body, param } = require("express-validator");

const {
  createSubscription,
  getMySubscription,
  cancelSubscription,
  renewSubscription,
  getAllSubscriptions
} = require("../controllers/subscriptionController");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Subscriptions
 *   description: Subscription creation, management, renewal and cancellation
 */

/**
 * @swagger
 * /api/subscriptions:
 *   get:
 *     summary: Get all subscriptions
 *     description: Admin-only endpoint to retrieve all users' subscriptions.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscriptions retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin privileges required
 */
router.get("/", protect, requireAdmin, getAllSubscriptions);

/**
 * @swagger
 * /api/subscriptions/my:
 *   get:
 *     summary: Get the logged-in user's subscription
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User subscription retrieved successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Subscription not found
 */
router.get("/my", protect, getMySubscription);

/**
 * @swagger
 * /api/subscriptions:
 *   post:
 *     summary: Subscribe to a plan
 *     description: Creates a subscription for the authenticated user. A user can have only one active subscription at a time.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - planId
 *             properties:
 *               planId:
 *                 type: string
 *                 example: 507f1f77bcf86cd799439011
 *               autoRenew:
 *                 type: boolean
 *                 default: false
 *                 example: false
 *     responses:
 *       201:
 *         description: Subscription created successfully
 *       400:
 *         description: Validation failed or invalid plan
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Plan not found
 *       409:
 *         description: User already has an active subscription
 */
router.post(
  "/",
  protect,
  [
    body("planId")
      .notEmpty()
      .withMessage("Plan ID is required")
      .bail()
      .isMongoId()
      .withMessage("Invalid plan ID"),

    body("autoRenew")
      .optional()
      .isBoolean()
      .withMessage("autoRenew must be true or false")
  ],
  validateRequest,
  createSubscription
);

/**
 * @swagger
 * /api/subscriptions/{id}/cancel:
 *   patch:
 *     summary: Cancel a subscription
 *     description: Cancels an active subscription belonging to the authenticated user.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB subscription ID
 *     responses:
 *       200:
 *         description: Subscription cancelled successfully
 *       400:
 *         description: Invalid subscription ID or subscription cannot be cancelled
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Subscription not found
 */
router.patch(
  "/:id/cancel",
  protect,
  param("id").isMongoId().withMessage("Invalid subscription ID"),
  validateRequest,
  cancelSubscription
);

/**
 * @swagger
 * /api/subscriptions/{id}/renew:
 *   post:
 *     summary: Renew a subscription
 *     description: Manually renews a cancelled or expired subscription, provided the user has no other active subscription.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB subscription ID
 *     responses:
 *       200:
 *         description: Subscription renewed successfully
 *       400:
 *         description: Invalid subscription ID or subscription cannot be renewed
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Subscription not found
 *       409:
 *         description: User already has another active subscription
 */
router.post(
  "/:id/renew",
  protect,
  param("id").isMongoId().withMessage("Invalid subscription ID"),
  validateRequest,
  renewSubscription
);

module.exports = router;
