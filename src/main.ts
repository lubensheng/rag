import "dotenv/config";
import * as readline from "readline";
import { loadDocuments } from "./indexing/loader.js";
import Embedder from "./generation/embedder.js";
import { Command } from "commander";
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

  console.log("chat 模式已开启，输入 exit 退出");
  while (true) {
    const text = await ask("> ");
    if (text === "exit") {
      rl.close();
      break;
    }
    console.log("收到：", text);
  }
}

function indexing() {
  // loadDocuments().then(async (res) => {
  //   const embedder = new Embedder();
  //   const allChunks = [];
  //   for (let i = 0; i < res.length; i++) {
  //     const name = res[i]!.name;
  //     const text = res[i]!.text;
  //     const r = await embedder.embed(text, name);
  //     allChunks.push(r);
  //   }
  //   const allMatrix = embedder.allVectorTransformMatrix(allChunks);
  //   embedder.saveMatrixByFlie(allMatrix);
  // });
}

async function main() {
  if (opts.chat) {
    await runChat();
  } else {
    indexing();
  }
}

main();
