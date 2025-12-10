const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const {
  enhanceProfessionaSummary,
  enhanceJobDescription,
  uploadResume,
} = require("../controller/ai.controller");

const aiRouter = express.Router();

aiRouter.post("/enhance-pro-sum", protect, enhanceProfessionaSummary);
aiRouter.post("/enhance-job-desc", protect, enhanceJobDescription);
aiRouter.post("/upload-resume", protect, uploadResume);

module.exports = { aiRouter };
