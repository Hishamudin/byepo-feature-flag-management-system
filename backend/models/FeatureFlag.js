const mongoose = require("mongoose");

const featureFlagSchema = new mongoose.Schema({
  featureKey: {
    type: String,
    required: true,
    trim: true
  },
  enabled: {
    type: Boolean,
    default: false
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organization",
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

featureFlagSchema.index({ featureKey: 1, organizationId: 1 }, { unique: true });

module.exports = mongoose.model("FeatureFlag", featureFlagSchema);
