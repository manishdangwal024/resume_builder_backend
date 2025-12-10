const express = require("express");
const {
  registerUser,
  loginUser,
  getUserById,
  getUserResume,
} = require("../controller/user.controller");
const { protect } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/data",protect, getUserById);
router.get("/resumes",protect,getUserResume)
module.exports = router;
