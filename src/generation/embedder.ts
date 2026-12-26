import OpenAI from "openai";
import path from "path";
import Matrix from "ml-matrix";
import Document from "../indexing/document.js";

class Embedder {
  private openAi: OpenAI;
  private model: string;
  constructor() {
    this.openAi = new OpenAI({
      baseURL: process.env.api_url,
      apiKey: process.env.api_key,
    });
    this.model = process.env.embedding_model;
  }

  get getModel() {
    return this.model;
  }

  private async getEmbedding(text: string) {
    const res = await this.openAi.embeddings.create({
      model: this.model,
      input: text,
    });
    return res.data[0]?.embedding;
  }

  public async batchEmbed(docs: Document[]) {
    const texts = docs.map((d) => d.text);
    const response = await this.openAi.embeddings.create({
      model: this.model,
      input: texts,
    });
    const rows = response.data.sort((a, b) => a.index - b.index);
    return new (Matrix as any)(rows.map((r) => r.embedding));
  }

  public async embedderStr(query: string) {
    const vec = await this.getEmbedding(query);
    return new (Matrix as any)([vec]);
  }
}

export default Embedder;
