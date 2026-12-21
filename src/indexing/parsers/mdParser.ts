import fs from "fs/promises";
import Document from "../document.js";

class MdParser {
  path: string;
  fileName: string;
  constructor(path: string, fileName: string) {
    this.path = path;
    this.fileName = fileName;
  }
  async parse() {
    const content = await fs.readFile(this.path, "utf-8");
    return new Document(this.fileName, content);
  }
}

export default MdParser;
