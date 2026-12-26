import type Embedder from "../generation/embedder.js";
import logger from "../logger.js";
import Document from "./document.js";
import type { Index } from "./index.js";
import { cosineSimilarity, topK } from "./utils.js";

class Hit {
  private document: Document;
  private score: number;
  constructor(doc: Document, s: number) {
    this.document = doc;
    this.score = s;
  }

  get getDocument() {
    return this.document;
  }

  get getScore() {
    return this.score;
  }
}

/**
 *
 * @param index 已经生成好的向量
 * @param embedder embedder
 * @param query 用户输入的
 * @param k top k 前k 个有用的数据
 */
export default async function search(
  index: Index,
  embedder: Embedder,
  query: string,
  k: number,
): Promise<Hit[]> {
  // 将问题转成向量
  const vector = await embedder.embedderStr(query);
  const re = cosineSimilarity(index.getVectors, vector);
  const result = topK(re, k);
  const hits: Hit[] = [];
  // return new Hit(new Document(index.fileName, index.text), result);
  // 把排名好的文章放在hits里面
  const docs = index.getDocuments;
  result.forEach((item) => {
    if (docs[item.index]) {
      const hit = new Hit(docs[item.index]!, item.score);
      hits.push(hit);
    }
  });
  logger.info(
    `当前用户问题是${query}, 跟用户相关的前${k}个文章分别是${hits.map((item) => item.getDocument.name).join(",")}`,
  );
  return hits;
}

export { Hit };
