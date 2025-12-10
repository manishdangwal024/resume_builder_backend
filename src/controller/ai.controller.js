const ai = require("../config/ai");
const resumeModel = require("../models/resume.model");
// controller for enhancing the resume's professional summary
// POST:/api/ai/enhance-pro-sum

const enhanceProfessionaSummary = async (req, res) => {
  try {
    const { userContent } = req.body;
    if (!userContent) {
      return res.status(400).json({
        message: "misiing required fields",
      });
    }
    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: [
        {
          role: "system",
          content:
            "you are an expert in resume writing.Your task is to enhance the professional summary of a reusme.The summary should be 1-2 sentences also highlighting key skills,experience,and carrer objectives.Make it compelling and ATS-frienfly.and only return text no option or anything else",
        },
        {
          role: "user",
          content: userContent,
        },
      ],
    });
    const enhancedContent = response.choices[0].message.content;
    return res.status(200).json({ enhancedContent });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// controller for enhancing resumes job description
//POST:  /api/ai/enhance-job-desc

const enhanceJobDescription = async (req, res) => {
  try {
    const { userContent } = req.body;
    if (!userContent) {
      return res.status(400).json({
        message: "Misiing required fields",
      });
    }
    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: [
        {
          role: "system",
          content:
            "you are an expert in resume writing.Your task is to enhance the Job description of a reusme.The job description should be 1-2 sentences also highlighting key responsibilities and achievements. Use action verbs and quantifiable results where posiible.Make it ATS-friendly.and only return text no option or anything else.",
        },
        {
          role: "user",
          content: userContent,
        },
      ],
    });
    const enhancedContent = response.choices[0].message.content;
    return res.status(200).json({ enhancedContent });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};

// contoller for uploading a resume to the databse
// POST:   /api/ai/upload-resume

// const uploadResume = async (req, res) => {
//   try {
//     const { resumeText, title } = req.body;
//     const userId = req.userId;
//     if (!resumeText) {
//       return res.status(400).json({
//         message: "Missing required fields",
//       });
//     }
//     const systemPrompt =
//       "You are an expert AI agent to extract data from resume.";
//     const userPrompt = `extract data  from this resume:${resumeText}
//     Provide data in the following JSON format with no addtional text before or after:
//    {
//     professional_summary: {
//       type: String,
//       default: "",
//     },
//     skills: [
//       {
//         type: String,
//       },
//     ],
//     personal_info: {
//       image: { type: String, default: "" },
//       full_name: { type: String, default: "" },
//       profession: { type: String, default: "" },
//       email: { type: String, default: "" },
//       phone: { type: String, default: "" },
//       location: { type: String, default: "" },
//       linkden: { type: String, default: "" },
//       website: { type: String, default: "" },
//     },
//     experience: [
//       {
//         company: { type: String },
//         position: { type: String },
//         start_date: { type: String },
//         end_date: { type: String },
//         description: { type: String },
//         is_current: {type:Boolean},
//       },
//     ],
//     projects: [
//       {
//         name: { type: String },
//         type: { type: String },
//         description: { type: String },
//       },
//     ],
//     education: [
//       {
//         institution: { type: String },
//         degree: { type: String },
//         field: { type: String },
//         graduation_date: { type: String },
//         gpa: { type: String },
//       },
// ]}
//     `;
//     const response = await ai.chat.completions.create({
//       model: process.env.OPENAI_MODEL,
//       messages: [
//         {
//           role: "system",
//           content: systemPrompt,
//         },
//         {
//           role: "user",
//           content: userPrompt,
//         },
//       ],
//       response_format: {
//         type: "json-object",
//       },
//     });
//     const extractedData = response.choices[0].message.content;
//     const parsedData = JSON.parse(extractedData);
//     const newResume = await resumeModel.create({
//       userId,
//       title,
//       ...parsedData,
//     });
//     res.status(200).json({ resumeId: newResume._id });
//   } catch (error) {
//     console.log(error.message);
//     return res.status(400).json({
//       message: error.message,
//     });
//   }
// };

const uploadResume = async (req, res) => {
  try {
    const { resumeText, title } = req.body;
    const userId = req.userId;

    if (!resumeText) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const systemPrompt =
      "You are an expert AI agent that extracts structured data from resumes. Always return ONLY valid JSON. No markdown, no comments, no explanation.";

    const userPrompt = `
Extract structured JSON resume data from the following text:

"${resumeText}"

Return EXACTLY in this JSON schema (no extra text):

{
  "professional_summary": "",
  "skills": [],
  "personal_info": {
    "image": "",
    "full_name": "",
    "profession": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkden": "",
    "website": ""
  },
  "experience": [
    {
      "company": "",
      "position": "",
      "start_date": "",
      "end_date": "",
      "description": "",
      "is_current": false
    }
  ],
  "projects": [
    {
      "name": "",
      "type": "",
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "graduation_date": "",
      "gpa": ""
    }
  ]
}
`;

    // ------------------------
    // OPENAI CALL
    // ------------------------
    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
    });

    // ------------------------
    // FIX: New OpenAI API uses output[0].content[0].text
    // ------------------------
    const extractedData =
      response.output?.[0]?.content?.[0]?.text ||
      response.choices?.[0]?.message?.content; // fallback for older API

    if (!extractedData) {
      return res.status(400).json({
        message: "AI returned empty response.",
      });
    }

    // DEBUG (optional)
    // console.log("AI Raw Output:", extractedData);

    // ------------------------
    // SAFE JSON PARSE
    // ------------------------
    let parsedData;
    try {
      parsedData = JSON.parse(extractedData);
    } catch (err) {
      return res.status(400).json({
        message: "AI returned invalid JSON.",
        raw: extractedData,
      });
    }

    // ------------------------
    // SAVE TO MONGO
    // ------------------------
    const newResume = await resumeModel.create({
      userId,
      title,
      ...parsedData,
    });

    return res.status(200).json({
      message: "Resume saved successfully",
      resumeId: newResume._id,
    });
  } catch (error) {
    console.error("Upload Resume Error:", error);
    return res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  enhanceProfessionaSummary,
  enhanceJobDescription,
  uploadResume,
};
