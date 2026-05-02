/**
 * Review Routes
 * Maps the review endpoints to their respective controllers and security middleware.
 */

const express = require('express');

// 1. Import Controller Functions
const {
  createReview,
  getApprovedReviewsByProduct,
  getAllReviews,
  getPendingReviews,
  updateReview,
  deleteReview,
  updateReviewStatus,
} = require('../controllers/reviewController');

// 2. Import Security Middleware
// 'protect' ensures the user is logged in
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// 3. Import Ownership Middleware
// 'isReviewOwnerOrAdmin' ensures only the creator or an admin can edit/delete
const { isReviewOwnerOrAdmin } = require('../middleware/reviewMiddleware');

const router = express.Router();

// --- PUBLIC ROUTES ---

/**
 * GET /api/reviews/product/:productId
 * Allows public access to view approved reviews for a specific product.
 */
router.get('/product/:productId', getApprovedReviewsByProduct);

// --- PROTECTED ROUTES (Requires Login) ---
// This line ensures all routes defined below this point require authentication
router.use(protect);

// Admin-only: Fetch ALL reviews across all products for moderation
router.get('/', adminOnly, getAllReviews);

// Admin-only: Fetch only pending reviews for moderation queue
router.get('/pending', adminOnly, getPendingReviews);

/**
 * POST /api/reviews
 * Allows any logged-in user to submit a new review.
 */
router.post('/', createReview);

/**
 * PUT /api/reviews/:id
 * Allows only the owner of the review or an admin to update it.
 */
router.put('/:id', isReviewOwnerOrAdmin, updateReview);

/**
 * DELETE /api/reviews/:id
 * Allows only the owner of the review or an admin to delete it.
 */
router.delete('/:id', isReviewOwnerOrAdmin, deleteReview);

/**
 * PATCH /api/reviews/:id/status
 * Restricted to Admins only. Used to approve or reject a submission.
 */
router.patch('/:id/status', adminOnly, updateReviewStatus);

module.exports = router;
