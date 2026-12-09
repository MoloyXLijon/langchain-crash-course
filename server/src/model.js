import { ChatOpenAI } from "@langchain/openai";
import { requireEnv } from "./env.js";

export const model = new ChatOpenAI({
  model: "glm-5.3",
  apiKey: requireEnv("HOSTINGER_AI_KEY"),
  configuration: {
    baseURL: "https://router.hostinger.com/v1",
  },
});
