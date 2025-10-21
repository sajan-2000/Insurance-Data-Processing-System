const mongoose = require('mongoose');

const policyCategorySchema = new mongoose.Schema({
  category_name: {
    type: String,
    required: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PolicyCategory', policyCategorySchema);
