const express = require("express");
const {
  createFeature,
  deleteFeature,
  getFeatures,
  updateFeature
} = require("../controllers/featureController");
const { authorize, protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorize("ORG_ADMIN"), getFeatures);
router.post("/", protect, authorize("ORG_ADMIN"), createFeature);
router.put("/:id", protect, authorize("ORG_ADMIN"), updateFeature);
router.delete("/:id", protect, authorize("ORG_ADMIN"), deleteFeature);

module.exports = router;
