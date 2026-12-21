/**
 * 该文件主要是读取文档的，也就是当前工程的documents
 */
import fs from "fs/promises";
import path from "path";
import Document from "./document.js";
import createParser from "./parsers/index.js";
import OpenAI from "openai";

const DOC_DIR = path.join(process.cwd(), "documents");

async function loadDocuments(): Promise<Document[]> {
  const entries = await fs.readdir(DOC_DIR, { withFileTypes: true });
  const docs: Document[] = [];
  const openAi = new OpenAI({
    baseURL: process.env.api_url,
    apiKey: process.env.api_key,
  });
  for (const entry of entries) {
    if (entry.isFile()) {
      const fullPath = path.join(DOC_DIR, entry.name);
      docs.push(await createParser(entry.name, fullPath, openAi));
    }
  }
  // 原始的向量
  return docs;
}

export { loadDocuments };
