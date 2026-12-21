/**
 * 这个是agent发起对话的openAi实例，可以model
 */

import OpenAI from "openai";

const getPrompt = (context: string, question: string) => {
  return `请根据下面的资料回答用户的问题，资料里没有的就说不知道。资料${context}, 问题：${question}`;
};

class Generation {
  client: OpenAI;
  model: string;

  public constructor() {
    this.client = new OpenAI({
      baseURL: process.env.api_url,
      apiKey: process.env.api_key,
    });
    this.model = process.env.chat_model;
  }

  public async answer(context: string, question: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [{ role: "user", content: getPrompt(context, question) }],
    });
    return response.choices[0]?.message?.content || "";
  }
}

export default Generation;
