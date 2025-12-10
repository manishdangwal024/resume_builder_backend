const OpenAI = require("openai").default;
const ai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: process.env.base_url,
});
module.exports = ai;