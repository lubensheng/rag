import OpenAI from "openai";

export default new OpenAI({
  baseURL: process.env.api_url,
  apiKey: process.env.api_key,
  timeout: 180
})