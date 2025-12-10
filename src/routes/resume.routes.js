const express = require("express");
const { protect } = require("../middleware/auth.middleware.js");
const {
  createResume,
  updateResume,
  deleteResume,
  getPublicById,
  getResumeById,
} = require("../controller/resume.controller.js");
const upload = require("../middleware/multer.middleware.js");

const resumeRouter = express.Router();

resumeRouter.post("/create", protect, createResume);
resumeRouter.put("/update", upload.single("image"), protect, updateResume);
resumeRouter.delete("/delete/:resumeId", protect, deleteResume);
resumeRouter.get("/get/:resumeId", protect, getResumeById);
resumeRouter.get("/public/:resumeId", getPublicById);

module.exports = resumeRouter;
