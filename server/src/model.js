import { ChatOpenAI } from "@langchain/openai";

export const model = new ChatOpenAI({
  model: "glm-5.3",
  apiKey: process.env.HOSTINGER_AI_KEY,
  configuration: {
    baseURL: "https://router.hostinger.com/v1",
  },
});
