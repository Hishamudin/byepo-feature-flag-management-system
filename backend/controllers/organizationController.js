const Organization = require("../models/Organization");

const createOrganization = async (req, res) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Organization name is required" });
    }

    const existingOrganization = await Organization.findOne({ name: name.trim() });

    if (existingOrganization) {
      return res.status(400).json({ message: "Organization already exists" });
    }

    const organization = await Organization.create({ name: name.trim() });
    return res.status(201).json(organization);
  } catch (error) {
    return res.status(500).json({ message: "Unable to create organization" });
  }
};

const getOrganizations = async (req, res) => {
  try {
    const organizations = await Organization.find().sort({ createdAt: -1 });
    return res.json(organizations);
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch organizations" });
  }
};

module.exports = { createOrganization, getOrganizations };
