const imagekit = require("../config/imagekit");
const resumeModel = require("../models/resume.model");
const fs = require("fs");

// controller for creating new resume
// post :/api/resume/create
const createResume = async (req, res) => {
  try {
    const userId = req.userId;

    const { title } = req.body;
    // create new resusme
    const newResume = await resumeModel.create({ userId, title });
    return res.status(201).json({
      message: "Resume created sucessfully",
      resume: newResume,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};
// controller for deleting the resume
// DELETE:/api/resumes/delete
const deleteResume = async (req, res) => {
  try {
    const userId = req.userID;
    const { resumeId } = req.params;
    await resumeModel.findOneAndDelete({ userId, _id: resumeId });
    return res.status(200).json({
      message: "Resume deleted sucessfully",
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};
// get user resume by id
// get: /api/resumes/get

const getResumeById = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;
    const resume = await resumeModel.findOne({ userId, _id: resumeId });
    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }
    resume.__v = undefined;
    resume.createdAt = undefined;
    resume.updatedAt = undefined;
    return res.status(200).json({
      resume,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// get resume by id public
// GET: /api/resumes/public
const getPublicById = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await resumeModel.findOne({ public: true, _id: resumeId });
    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }
    return res.status(404).json({
      resume,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// contoller for updating a resume
// PUT:/api/reumes/update

const updateResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId, resumeData, removeBackground } = req.body;
    const image = req.file;
    let resumeDataCopy;
    if (typeof resumeData === "string") {
      resumeDataCopy = await JSON.parse(resumeData);
    } else {
      resumeDataCopy = structuredClone(resumeData);
    }
    if (image) {
      const imageBufferData = fs.createReadStream(image.path);
      const response = await imagekit.files.upload({
        file: imageBufferData,
        fileName: "resume.png",
        folder: "user-resumes",
        transformation: {
          pre:
            "w-300,h-300,fo-face,z-0.75" +
            (removeBackground ? ",e-bgremove" : ""),
        },
      });
      resumeDataCopy.personal_info.image = response.url;
    }

    const resume = await resumeModel.findByIdAndUpdate(
      { userId, _id: resumeId },
      resumeDataCopy,
      { new: true }
    );
    return res.status(200).json({ message: "Saved successfully", resume });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createResume,
  deleteResume,
  getResumeById,
  getPublicById,
  updateResume,
};
