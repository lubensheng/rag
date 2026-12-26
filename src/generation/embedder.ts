import OpenAI from "openai";
import path from "path";
import fs from "fs/promises";
import Matrix from "ml-matrix";
import Document from "../indexing/document.js";
import type { Chunk } from "../indexing/type.js";

const VEC_DIR = path.join(process.cwd(), "vec");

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

  // 读取当前已经交给embedding模型跑过的向量数据
  public async loadCurrentFileVecChunks(): Promise<Chunk[]> {
    const all: Chunk[] = [];
    const reader = await fs.readdir(VEC_DIR, { withFileTypes: true });
    for (const e of reader) {
      if (e.isFile() && e.name.endsWith(".json")) {
        const filePath = path.join(VEC_DIR, e.name);
        const fileContent = JSON.parse(await fs.readFile(filePath, "utf-8"));
        const originalName = path.basename(e.name, ".json");
        for (const c of fileContent) {
          all.push({ ...c, fileName: originalName });
        }
      }
    }
    return all;
  }
}

export default Embedder;
