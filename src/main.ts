import 'dotenv/config'
import { loadDocuments } from './indexing/loader.js'
import Embedder from './generation/embedder.js';
console.log(process.env.api_key)
loadDocuments().then(async res => {
    console.log(res);
    const embedder = new Embedder();
    const allChunks = [];
    for (let i = 0; i < res.length; i++) {
        const name = res[i]!.name;
        const text = res[i]!.text;
        const r = await embedder.embed(text, name);
        allChunks.push(r);
    }
    console.log(allChunks);
})