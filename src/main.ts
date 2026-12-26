import "dotenv/config";
import * as readline from "readline";
import { loadDocuments } from "./indexing/loader.js";
import Embedder from "./generation/embedder.js";
import { Command } from "commander";
import search from "./indexing/search.js";
import buildIndex, { loadIndex, saveIndex } from "./indexing/index.js";
import Reranker from "./indexing/reranker.js";
console.log(process.env.api_key);
const program = new Command();
program.option("--chat", "开启交互式控制台输入").parse();
const opts = program.opts();

console.log(process.argv);

async function runChat() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "> ",
  });

  function ask(q: string): Promise<string> {
    return new Promise((resolve) => rl.question(q, (v) => resolve(v.trim())));
  }
  const indexes = await loadIndex();
  const embedder = new Embedder();
  const rerank = new Reranker();
  console.log("chat 模式已开启，输入 exit 退出");
  while (true) {
    const text = await ask("> ");
    if (text === "exit") {
      rl.close();
      break;
    }
    console.log("收到：", text);
    const hits = await search(indexes, embedder, text, 5);
    const rerankHits = await rerank.rerank(text, hits, 3);
    console.log(rerankHits);
  }
}

async function indexing() {
  const res = await loadDocuments();
  const embedder = new Embedder();
  console.log(res);
  const indexes = await buildIndex(res, embedder);
  saveIndex(indexes);
}

async function main() {
  if (opts.chat) {
    await runChat();
  } else {
    indexing();
  }
}

main();
