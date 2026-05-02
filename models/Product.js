const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  averageRating: {
    type: Number,
    default: 0,
  },
  reviewCount: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model('Product', productSchema);
