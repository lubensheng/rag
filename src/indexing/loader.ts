/**
 * 该文件主要是读取文档的，也就是当前工程的documents
 */
import fs from "fs/promises";
import path from "path";
import Document from "./document.js";
import createParser from "./parsers/index.js";
import openAiInstance from "../openAiInstance.js";

const DOC_DIR = path.join(process.cwd(), "documents");

async function loadDocuments(): Promise<Document[]> {
  const entries = await fs.readdir(DOC_DIR, { withFileTypes: true });
  const docs: Document[] = [];
  for (const entry of entries) {
    if (entry.isFile()) {
      const fullPath = path.join(DOC_DIR, entry.name);
      docs.push(await createParser(entry.name, fullPath, openAiInstance));
    }
  }
  // 原始的向量
  return docs;
}


export { loadDocuments };
