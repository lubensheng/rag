import type OpenAI from "openai";
import Document from "../document.js";
import MdParser from "./mdParser.js";

const SUPPORTED_SUFFIXES = ["md", "pdf", "docx", "png", "jpg", "jpeg"];

function getFileType(name: string) {
  return name.slice(name.lastIndexOf(".") + 1).toLocaleLowerCase();
}

async function createParser(
  fileName: string,
  filePath: string,
  client: OpenAI,
): Promise<Document> {
  const fileType = getFileType(fileName);
  if (!SUPPORTED_SUFFIXES.includes(fileType)) {
    throw new Error(`不支持的文件类型：${fileType}`);
  }
  switch (fileType) {
    case "md":
      return await new MdParser(filePath, fileName).parse();
    default: {
      throw new Error(`不支持的文件类型：${fileType}`);
    }
  }
}

export default createParser;
