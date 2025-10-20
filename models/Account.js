const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  accountName: {
    type: String,
    required: false,
    default: 'Unknown Account'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Account', accountSchema);
