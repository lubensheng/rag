import logger from "../logger.js";
import type { Hit } from "./search.js";

type RerankerResult = {
  index: number;
  relevance_score: number;
  document: any;
};

class Reranker {
  private url: string;
  private headers: {
    Authorization: string;
  };
  private model: string;

  constructor() {
    this.url = process.env.api_url + "/rerank";
    this.headers = {
      Authorization: `Bearer ${process.env.api_key}`,
    };
    this.model = process.env.rerank_model;
  }

  public async rerank(query: string, hits: Hit[], k: number): Promise<Hit[]> {
    const res = await fetch(this.url, {
      headers: this.headers,
      method: "POST",
      body: JSON.stringify({
        model: this.model,
        query,
        documents: hits.map((h) => h.getDocument).map((item) => item.text),
        top_n: k,
      }),
    });
    console.log(hits);
    const r = await res.json();
    console.log(r);
    const results: RerankerResult[] = r.results;
    const reHits: Hit[] = [];
    logger.info(
      `rerank后的文章有${results.length}, 他们的分数分别是${results.map((i) => String(i.relevance_score)).join(",")}`,
    );
    results.forEach((item) => {
      const r = hits[item.index];
      if (r) {
        reHits.push(r);
      }
    });
    return reHits;
  }
}

export default Reranker;
