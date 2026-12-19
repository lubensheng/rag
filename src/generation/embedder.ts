import OpenAI from "openai";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import path from "path";
import fs from "fs/promises";

const VEC_DIR = path.join(process.cwd(), "vec");

async function ensureVecDir() {
  try {
    await fs.access(VEC_DIR);
  } catch {
    await fs.mkdir(VEC_DIR, { recursive: true });
  }
}

// 这个文档切片的，因为如果一下子全部把数据给模型，模型上下文是有大小限制的
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 80,
});

type Chunk = {
  fileName: string;
  text: string;
  vector: number[];
};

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

  private async getEmbedding(text: string) {
    const res = await this.openAi.embeddings.create({
      model: this.model,
      input: text,
    });
    return res.data[0]?.embedding || [];
  }

  private async saveDocVector(chunks: Chunk[], docName: string) {
    await ensureVecDir();
    const targetPath = path.join(VEC_DIR, `${docName}.json`);
    await fs.writeFile(targetPath, JSON.stringify(chunks, null, 2), "utf-8");
  }

  public async embed(text: string, fileName: string) {
    const historyChunks = await this.loadCurrentFileVecChunks();
    const currentHistoryChunks = historyChunks.find(item => item.fileName === fileName);
    if (currentHistoryChunks) {
      console.log('命中当前缓存的向量');
      console.log(currentHistoryChunks);
      return currentHistoryChunks;
    }
    const chunks = await splitter.splitText(text);
    const allChunks: Chunk[] = [];
    for (const chunkText of chunks) {
      const vec = await this.getEmbedding(chunkText);
      if (vec) {
        allChunks.push({
          fileName: fileName,
          text: chunkText,
          vector: vec,
        });
      }
    }
    await this.saveDocVector(allChunks, fileName);
    return allChunks;
  }

  // 读取当前已经交给embeding模型跑过的向量数据
  private async loadCurrentFileVecChunks(): Promise<Chunk[]> {
    const all: Chunk[] = []
    const reader = await fs.readdir(VEC_DIR, { withFileTypes: true });
    for (const e of reader) {
      if (e.isFile() && e.name.endsWith('.json')) {
        const filePath = path.join(VEC_DIR, e.name);
        const fileContent = JSON.parse(await fs.readFile(filePath, 'utf-8'))
        const originalName = path.basename(e.name, '.json');
        for (const c of fileContent) {
          all.push({ ...c, fileName: originalName })
        }
      }
    }
    return all;
  }
}

export default Embedder;
