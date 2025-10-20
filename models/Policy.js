const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  policy_number: {
    type: String,
    required: true,
    unique: true
  },
  policy_start_date: {
    type: Date,
    required: false
  },
  policy_end_date: {
    type: Date,
    required: false
  },
  // Foreign key references
  policy_category_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PolicyCategory',
    required: false
  },
  company_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PolicyCarrier',
    required: false
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Policy', policySchema);
