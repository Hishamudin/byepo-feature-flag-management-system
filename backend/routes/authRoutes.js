const express = require("express");
const { loginSuperAdmin, signupAdmin, loginAdmin } = require("../controllers/authController");

const router = express.Router();

router.post("/superadmin/login", loginSuperAdmin);
router.post("/admin/signup", signupAdmin);
router.post("/admin/login", loginAdmin);

module.exports = router;
