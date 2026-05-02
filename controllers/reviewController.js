/**
 * Review Controller
 * Handles business logic for the Review & Feedback Management System.
 */

const Review = require('../models/Review');
const mongoose = require('mongoose');

/**
 * 1. createReview
 * Creates a new review for a product.
 * Logic: Checks if user already reviewed before attempting (handled by unique index error catch).
 */
exports.createReview = async (req, res) => {
  try {
    const { product, rating, comment } = req.body;

    const review = await Review.create({
      product,
      user: req.user.id, // req.user comes from auth middleware
      rating,
      comment,
      status: 'pending', // Default status for moderation
    });

    res.status(201).json({
      status: 'success',
      message: 'Review submitted and pending approval.',
      data: { review },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'fail',
        message: 'You have already reviewed this product.',
      });
    }
    res.status(400).json({ status: 'fail', message: error.message });
  }
};

/**
 * 2. getApprovedReviewsByProduct
 * Fetches all reviews for a product that have an 'approved' status.
 */
exports.getApprovedReviewsByProduct = async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      status: 'approved',
    })
    .populate('user', 'name email') // Link user details
    .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: reviews.length,
      data: { reviews },
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * 3. getAllReviews (Admin Only)
 * Fetches all reviews from the database, regardless of status.
 * Optionally filter by status (e.g., ?status=pending).
 */
exports.getAllReviews = async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};

    const reviews = await Review.find(filter)
      .populate('user', 'name email')
      .populate('product', 'name') // Link product name for admin
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: reviews.length,
      data: { reviews },
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * 4. getPendingReviews (Admin Only)
 * Fetches all reviews that are still pending moderation.
 */
exports.getPendingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ status: 'pending' })
      .populate('user', 'name email')
      .populate('product', 'name')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: reviews.length,
      data: { reviews },
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * 5. updateReview
 * Allows a user to modify their rating or comment.
 * Resets status to 'pending' for re-moderation.
 */
exports.updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id }, // Ensure user owns the review
      { rating, comment, status: 'pending' },
      { new: true, runValidators: true }
    );

    if (!review) {
      return res.status(404).json({
        status: 'fail',
        message: 'Review not found or you do not have permission.',
      });
    }

    // Recalculate rating because status changed to 'pending'
    await this.recalculateProductRating(review.product);

    res.status(200).json({
      status: 'success',
      data: { review },
    });
  } catch (error) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
};

/**
 * 6. deleteReview
 * Permanently removes a review from the database.
 */
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!review) {
      return res.status(404).json({
        status: 'fail',
        message: 'Review not found or you do not have permission.',
      });
    }

    // Update product stats
    await this.recalculateProductRating(review.product);

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * 7. updateReviewStatus (Admin Only)
 * Approves or rejects a review.
 */
exports.updateReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!review) {
      return res.status(404).json({
        status: 'fail',
        message: 'Review not found.',
      });
    }

    // Update product rating based on new approval status
    await this.recalculateProductRating(review.product);

    res.status(200).json({
      status: 'success',
      data: { review },
    });
  } catch (error) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
};

/**
 * 8. recalculateProductRating (Internal Utility)
 * Updates the Product model's average rating and total review count.
 */
exports.recalculateProductRating = async (productId) => {
  // We use the Product model (assumed to exist)
  const Product = mongoose.model('Product');

  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId), status: 'approved' } },
    {
      $group: {
        _id: '$product',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingsQuantity: stats[0].nRating,
      ratingsAverage: Math.round(stats[0].avgRating * 10) / 10,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingsQuantity: 0,
      ratingsAverage: 0,
    });
  }
};
