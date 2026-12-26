import path from "path";
import fs from "fs/promises";
import type Embedder from "../generation/embedder.js";
import type Document from "./document.js";
import Matrix from "ml-matrix";

// 存储路径
const VEC_DIR = path.join(process.cwd(), "vec");

async function ensureVecDir(path: string) {
  try {
    await fs.access(path);
  } catch {
    await fs.mkdir(path, { recursive: true });
  }
}

export class Index {
  private documents: Document[];
  private vectors: any;
  private model: string;

  constructor(docs: Document[], vec: any, mo: string) {
    this.documents = docs;
    this.model = mo;
    this.vectors = vec;
  }

  get getDocuments() {
    return this.documents;
  }

  get getVectors() {
    return this.vectors;
  }

  get getModel() {
    return this.model;
  }

  set setDocuments(docs: Document[]) {
    this.documents = docs;
  }

  set setVectors(ves: any) {
    this.vectors = ves;
  }

  set setModel(mo: string) {
    this.model = mo;
  }
}

async function buildIndex(docs: Document[], embed: Embedder) {
  const vector = await embed.batchEmbed(docs);
  console.log(vector);
  return new Index(docs, vector, embed.getModel);
}

export async function saveIndex(index: Index, savePath = VEC_DIR) {
  await ensureVecDir(savePath);
  const targetPath = path.join(VEC_DIR, `vectors.json`);
  const documentInfoPath = path.join(VEC_DIR, "documents.json");
  await fs.writeFile(targetPath, JSON.stringify(index.getVectors), "utf-8");
  await fs.writeFile(
    documentInfoPath,
    JSON.stringify({
      model: index.getModel,
      documents: index.getDocuments,
    }),
    "utf-8",
  );
}

export async function loadIndex(vecPath = VEC_DIR): Promise<Index> {
  const entries = await fs.readdir(vecPath, { withFileTypes: true });
  const index = new Index([], "", "");
  for (const entry of entries) {
    if (entry.isFile()) {
      const fullPath = path.join(vecPath, entry.name);
      if (entry.name === "documents.json") {
        const contents = JSON.parse(await fs.readFile(fullPath, "utf-8"));
        index.setDocuments = contents.documents;
        index.setModel = contents.model;
      }
      if (entry.name === "vectors.json") {
        const contents = JSON.parse(await fs.readFile(fullPath, "utf-8"));
        index.setVectors = new (Matrix as any)(contents);
      }
    }
  }
  return index;
}

export default buildIndex;
