import OpenAI from "openai";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import path from "path";
import fs from "fs/promises";
import Matrix from "ml-matrix";
import logger from "../logger.js";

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

/**
 * @fileName 文件名称带后缀
 * @text 文件内容 切块后的
 * @vector 向量
 * @model embedding模型
 */
type Chunk = {
  fileName: string;
  text: string;
  vector: number[];
  model: string;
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
    return res.data[0]?.embedding;
  }

  private async saveDocVector(chunks: Chunk[], docName: string) {
    await ensureVecDir();
    const targetPath = path.join(VEC_DIR, `${docName}.json`);
    await fs.writeFile(targetPath, JSON.stringify(chunks, null, 2), "utf-8");
  }

  public async embed(text: string, fileName: string) {
    const historyChunks = await this.loadCurrentFileVecChunks();
    const currentHistoryChunks = historyChunks.find(
      (item) => item.fileName === fileName,
    );
    if (currentHistoryChunks) {
      logger.info("命中当前缓存的向量" + fileName);
      return [currentHistoryChunks];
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
          model: this.model,
        });
      }
    }
    await this.saveDocVector(allChunks, fileName);
    this.logEmbedding(this.model, fileName, allChunks);
    return allChunks;
  }

  public allVectorTransformMatrix(chunks: Chunk[][]) {
    if (chunks.length === 0) {
      logger.warn("没有解析到对应的向量");
      return;
    }
    const rows = [...chunks.map((c) => c.map((c1) => c1.vector))][0];
    return new (Matrix as any)(rows);
  }

  public async saveMatrixByFlie(data: []) {
    await ensureVecDir();
    const targetPath = path.join(VEC_DIR, `vector.npy`);
    await fs.writeFile(targetPath, data, "utf-8");
  }

  // 读取当前已经交给embedding模型跑过的向量数据
  private async loadCurrentFileVecChunks(): Promise<Chunk[]> {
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

  private logEmbedding(
    model: string,
    currentFileName: string,
    chunks: Chunk[],
  ) {
    logger.info("当前embedding模型" + model);
    logger.info("当前文件名称" + currentFileName);
    chunks.forEach((chunk) => {
      logger.info("当前切片向量长度" + chunk.vector.length);
    });
  }
}

export default Embedder;
