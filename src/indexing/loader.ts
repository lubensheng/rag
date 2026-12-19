/**
 * 该文件主要是读取文档的，也就是当前工程的documents
 */
import fs from "fs/promises";
import OpenAI from "openai";
import path from "path";

const DOC_DIR = path.join(process.cwd(), "documents");

class Document {
  public name: string;
  public text: string;
  public constructor(name: string, text: string) {
    this.name = name;
    this.text = text;
  }
}

async function loadDocuments(): Promise<Document[]> {
  const entries = await fs.readdir(DOC_DIR, { withFileTypes: true });
  const docs: Document[] = [];
  for (const entry of entries) {
    if (entry.isFile()) {
      const fullPath = path.join(DOC_DIR, entry.name);
      const content = await fs.readFile(fullPath, "utf-8");
      const doc = new Document(entry.name, content);
      docs.push(doc);
    }
  }
  return docs;
}

export { Document, loadDocuments };
