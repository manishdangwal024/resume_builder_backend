const express = require("express");
const cookieParser = require("cookie-parser");
const userRouter = require("../src/routes/user.routes");
const resumeRouter = require("../src/routes/resume.routes.js");
const cors = require("cors");
const { aiRouter } = require("./routes/ai.routes.js");
const app = express();
app.use(express.json());
app.use(cors());
app.use("/api/auth", userRouter);
app.use("/api/resumes", resumeRouter);
app.use('/api/ai',aiRouter)
app.use(cookieParser());
app.get("/", (req, res) => {
  res.send("hello world");
});

module.exports = app;
