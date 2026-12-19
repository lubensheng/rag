import type OpenAI from "openai";

const SUPPORTED_SUFFIXES = ["md", "pdf", "docx", "png", "jpg", "jpeg"];

function getFileType(name: string) {
  return name.slice(name.lastIndexOf(".") + 1).toLocaleLowerCase();
}

function createParser(fileName: string, fileContent: string, client: OpenAI) {
  const fileType = getFileType(fileName);
  if (!SUPPORTED_SUFFIXES.includes(fileType)) {
    throw new Error(`不支持的文件类型：${fileType}`);
  }
  switch (fileType) {
    case "md":
      return fileContent;
    default: {
      throw new Error(`不支持的文件类型：${fileType}`);
    }
  }
}

export default createParser;
