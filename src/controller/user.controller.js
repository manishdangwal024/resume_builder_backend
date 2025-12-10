const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const resumeModel = require("../models/resume.model");

async function registerUser(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const user = await userModel.findOne({ email });

    if (user) {
      return res.status(400).json({
        message: "User already exist",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await userModel.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token);
    res.status(201).json({
      message: "user created Sucessfully",
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }
    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    user.password = undefined;
    res.cookie("token", token);
    res.status(200).json({
      message: "user logged in successfully",
      user,
      token
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}

// controller for getting user by id
// GET: /api/users/data

async function getUserById(req, res) {
  try {
    const  userId  = req.userId;
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }
    user.password = undefined;
    res.status(200).json({
      message: "user fetched successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
}

// controller for getting resume
// GET:/api/users/resumes

const getUserResume = async (req, res) => {
  try {
    const userId = req.userId;
    // return user resume
    const resumes = await resumeModel.find({ userId });

    return res.status(200).json({resumes})
  } catch (error) {
    return res.status(400).json({
      messsage: error.message,
    });
  }
};

module.exports = { registerUser, loginUser, getUserById ,getUserResume};
