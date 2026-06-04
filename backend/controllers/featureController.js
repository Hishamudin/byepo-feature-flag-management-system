const FeatureFlag = require("../models/FeatureFlag");
const Organization = require("../models/Organization");
const mongoose = require("mongoose");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const featureKeyPattern = /^[a-zA-Z0-9_.-]+$/;

const ensureOrganizationAdminHasOrganization = (req, res) => {
  if (!req.user.organizationId) {
    res.status(403).json({ message: "Organization admin is not assigned to an organization" });
    return false;
  }

  return true;
};

const getFeatures = async (req, res) => {
  try {
    if (!ensureOrganizationAdminHasOrganization(req, res)) {
      return null;
    }

    const features = await FeatureFlag.find({ organizationId: req.user.organizationId }).sort({ createdAt: -1 });
    return res.json(features);
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch feature flags" });
  }
};

const createFeature = async (req, res) => {
  try {
    const { featureKey, enabled } = req.body;

    if (!ensureOrganizationAdminHasOrganization(req, res)) {
      return null;
    }

    if (typeof featureKey !== "string" || !featureKey.trim()) {
      return res.status(400).json({ message: "Feature key is required" });
    }

    if (!featureKeyPattern.test(featureKey.trim())) {
      return res.status(400).json({ message: "Feature key can contain only letters, numbers, underscores, dots, and hyphens" });
    }

    const existingFeature = await FeatureFlag.findOne({
      featureKey: featureKey.trim(),
      organizationId: req.user.organizationId
    });

    if (existingFeature) {
      return res.status(400).json({ message: "Feature key already exists for this organization" });
    }

    const feature = await FeatureFlag.create({
      featureKey: featureKey.trim(),
      enabled: Boolean(enabled),
      organizationId: req.user.organizationId
    });

    return res.status(201).json(feature);
  } catch (error) {
    return res.status(500).json({ message: "Unable to create feature flag" });
  }
};

const updateFeature = async (req, res) => {
  try {
    const { featureKey, enabled } = req.body;

    if (!ensureOrganizationAdminHasOrganization(req, res)) {
      return null;
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid feature flag id" });
    }

    const feature = await FeatureFlag.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId
    });

    if (!feature) {
      return res.status(404).json({ message: "Feature flag not found" });
    }

    if (featureKey !== undefined) {
      if (typeof featureKey !== "string" || !featureKey.trim()) {
        return res.status(400).json({ message: "Feature key cannot be empty" });
      }

      if (!featureKeyPattern.test(featureKey.trim())) {
        return res.status(400).json({ message: "Feature key can contain only letters, numbers, underscores, dots, and hyphens" });
      }

      feature.featureKey = featureKey.trim();
    }

    if (enabled !== undefined) {
      feature.enabled = Boolean(enabled);
    }

    const updatedFeature = await feature.save();
    return res.json(updatedFeature);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Feature key already exists for this organization" });
    }

    return res.status(500).json({ message: "Unable to update feature flag" });
  }
};

const deleteFeature = async (req, res) => {
  try {
    if (!ensureOrganizationAdminHasOrganization(req, res)) {
      return null;
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid feature flag id" });
    }

    const feature = await FeatureFlag.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user.organizationId
    });

    if (!feature) {
      return res.status(404).json({ message: "Feature flag not found for this organization" });
    }

    return res.json({ message: "Feature flag deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete feature flag" });
  }
};

const checkFeature = async (req, res) => {
  try {
    const { organizationName, featureKey } = req.body;

    if (
      typeof organizationName !== "string" ||
      typeof featureKey !== "string" ||
      !organizationName.trim() ||
      !featureKey.trim()
    ) {
      return res.status(400).json({ message: "Organization name and feature key are required" });
    }

    const organization = await Organization.findOne({ name: organizationName.trim() });

    if (!organization) {
      return res.status(404).json({ message: "Organization not found" });
    }

    const feature = await FeatureFlag.findOne({
      organizationId: organization._id,
      featureKey: featureKey.trim()
    });

    if (!feature) {
      return res.status(404).json({ message: "Feature flag not found" });
    }

    return res.json({ enabled: feature.enabled });
  } catch (error) {
    return res.status(500).json({ message: "Unable to check feature flag" });
  }
};

module.exports = {
  getFeatures,
  createFeature,
  updateFeature,
  deleteFeature,
  checkFeature
};
