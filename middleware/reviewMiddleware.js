/**
 * Review Authorization Middleware
 * Ensures the person taking action is either the review author or an administrator.
 */

const Review = require('../models/Review');

/**
 * isReviewOwnerOrAdmin
 * Logic:
 * 1. Finds the review by the ID in the URL.
 * 2. Checks if the review exists (Returns 404 if missing).
 * 3. Compares the review's User ID with the logged-in User's ID.
 * 4. Checks if the logged-in user has an 'admin' role.
 * 5. Attaches the review to 'req.review' to save database calls in the controller.
 */
const isReviewOwnerOrAdmin = async (req, res, next) => {
  try {
    // 1. Fetch the review from the database using the route parameter (:id)
    const review = await Review.findById(req.params.id);

    // 2. If no review is found, return a 404 Not Found error
    if (!review) {
      return res.status(404).json({
        status: 'fail',
        message: 'Review not found.',
      });
    }

    // 3. Authorization Check:
    // User is authorized if they are the owner OR if they are an admin
    const isOwner = review.user.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (isOwner || isAdmin) {
      // 4. Attach the found review to the request object for use in the controller
      req.review = review;
      next();
    } else {
      // 5. If neither, return a 403 Forbidden error
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to perform this action.',
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Authorization check failed.',
    });
  }
};

module.exports = { isReviewOwnerOrAdmin };
