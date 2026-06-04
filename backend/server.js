require("dotenv").config();

const cors = require("cors");
const express = require("express");
const connectDB = require("./config/db");
const { checkFeature } = require("./controllers/featureController");
const authRoutes = require("./routes/authRoutes");
const featureRoutes = require("./routes/featureRoutes");
const organizationRoutes = require("./routes/organizationRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "Feature Flag Management API is running" });
});

app.use("/api", authRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/features", featureRoutes);
app.post("/api/check-feature", checkFeature);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  console.error(error);

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Request body must be valid JSON" });
  }

  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
