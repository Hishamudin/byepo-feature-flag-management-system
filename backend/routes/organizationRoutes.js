const express = require("express");
const { createOrganization, getOrganizations } = require("../controllers/organizationController");
const { authorize, protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, authorize("SUPER_ADMIN"), createOrganization);
router.get("/", protect, authorize("SUPER_ADMIN"), getOrganizations);

module.exports = router;
