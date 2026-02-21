const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ['interested', 'ignored', 'accepted', 'rejected'],
        message: '"{VALUE}" is not a valid status',
      },
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate requests between same pair
requestSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });

module.exports = mongoose.model('Request', requestSchema);
