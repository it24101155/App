const mongoose = require('mongoose');

/**
 * recalculateProductRating
 * 
 * This utility function updates a product's statistics (average rating and review count)
 * based on the 'approved' reviews currently in the database.
 */
exports.recalculateProductRating = async (productId) => {
  // We use the Review and Product models
  const Review = mongoose.model('Review');
  const Product = mongoose.model('Product');

  // Using MongoDB Aggregation Pipeline for efficient calculation
  const stats = await Review.aggregate([
    {
      // 1. Filter: Only count reviews for this product that are APPROVED
      $match: { 
        product: new mongoose.Types.ObjectId(productId), 
        status: 'approved' 
      },
    },
    {
      // 2. Group: Calculate total number of reviews and the average score
      $group: {
        _id: '$product',
        count: { $sum: 1 },
        average: { $avg: '$rating' },
      },
    },
  ]);

  // 3. Update the Product model with the results
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      averageRating: Math.round(stats[0].average * 10) / 10, // Round to 1 decimal place (e.g., 4.5)
      reviewCount: stats[0].count,
    });
  } else {
    // 4. Default: If no approved reviews exist, reset everything to 0
    await Product.findByIdAndUpdate(productId, {
      averageRating: 0,
      reviewCount: 0,
    });
  }
};
