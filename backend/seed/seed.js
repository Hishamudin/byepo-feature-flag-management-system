require("dotenv").config();

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const FeatureFlag = require("../models/FeatureFlag");
const Organization = require("../models/Organization");
const User = require("../models/User");

const seed = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required to run the seed script");
  }

  await mongoose.connect(process.env.MONGO_URI);

  await Promise.all([
    FeatureFlag.deleteMany({}),
    User.deleteMany({ role: "ORG_ADMIN" }),
    Organization.deleteMany({})
  ]);

  const [zoho, acme] = await Organization.insertMany([
    { name: "Zoho" },
    { name: "Acme" }
  ]);

  const password = await bcrypt.hash("admin123", 10);

  await User.insertMany([
    {
      name: "Zoho Admin",
      email: "admin@zoho.com",
      password,
      role: "ORG_ADMIN",
      organizationId: zoho._id
    },
    {
      name: "Acme Admin",
      email: "admin@acme.com",
      password,
      role: "ORG_ADMIN",
      organizationId: acme._id
    }
  ]);

  await FeatureFlag.insertMany([
    {
      featureKey: "dark_mode",
      enabled: true,
      organizationId: zoho._id
    },
    {
      featureKey: "beta_checkout",
      enabled: false,
      organizationId: zoho._id
    },
    {
      featureKey: "dark_mode",
      enabled: false,
      organizationId: acme._id
    }
  ]);

  console.log("Seed data created successfully");
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
