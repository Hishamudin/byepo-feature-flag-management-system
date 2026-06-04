const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Organization = require("../models/Organization");
const User = require("../models/User");

const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: user.id || user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const loginSuperAdmin = (req, res) => {
  try {
    const { email, password } = req.body;
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || "superadmin@system.com";
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || "admin123";

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    if (email.trim().toLowerCase() !== superAdminEmail.toLowerCase() || password !== superAdminPassword) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = {
      id: "super-admin",
      name: "Super Admin",
      email: superAdminEmail,
      role: "SUPER_ADMIN",
      organizationId: null
    };

    return res.json({
      token: generateToken(user),
      user
    });
  } catch (error) {
    if (error.message === "JWT_SECRET is not configured") {
      return res.status(500).json({ message: "Authentication service is not configured" });
    }

    return res.status(500).json({ message: "Unable to log in" });
  }
};

const signupAdmin = async (req, res) => {
  try {
    const { name, email, password, organizationName } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof organizationName !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password ||
      !organizationName.trim()
    ) {
      return res.status(400).json({ message: "Name, email, password, and organization name are required" });
    }

    const normalizedOrganizationName = organizationName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail.includes("@")) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const organization = await Organization.findOne({ name: normalizedOrganizationName });

    if (!organization) {
      return res.status(404).json({ message: "Organization not found. Ask a super admin to create it first" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "ORG_ADMIN",
      organizationId: organization._id
    });

    return res.status(201).json({
      token: generateToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    if (error.message === "JWT_SECRET is not configured") {
      return res.status(500).json({ message: "Authentication service is not configured" });
    }

    return res.status(500).json({ message: "Unable to create admin account" });
  }
};

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), role: "ORG_ADMIN" });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    return res.json({
      token: generateToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    if (error.message === "JWT_SECRET is not configured") {
      return res.status(500).json({ message: "Authentication service is not configured" });
    }

    return res.status(500).json({ message: "Unable to log in" });
  }
};

module.exports = {
  generateToken,
  loginSuperAdmin,
  signupAdmin,
  loginAdmin
};
