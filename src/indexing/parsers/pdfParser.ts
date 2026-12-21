import type OpenAI from "openai";
import fs from "fs/promises";
import Document from "../document.js";

class PdfParser {
  private openAi: OpenAI;
  private path: string;
  private fileName: string;
  constructor(client: OpenAI, path: string, fileName: string) {
    this.openAi = client;
    this.path = path;
    this.fileName = fileName;
  }
  async parse() {
    const content = await fs.readFile(this.path, "utf-8");
    return new Document(this.fileName, content);
  }
}

export default PdfParser;
