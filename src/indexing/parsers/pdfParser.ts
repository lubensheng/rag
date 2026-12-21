import type OpenAI from "openai";
import type { Setting } from "../type.js";

class PdfParser {
  private openAi: OpenAI;
  private pdfSetting: Setting;
  constructor(client: OpenAI, setting: Setting) {
    this.openAi = client;
    this.pdfSetting = setting;
  }
}

export default PdfParser;