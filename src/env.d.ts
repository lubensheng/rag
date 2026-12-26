declare global {
  namespace NodeJS {
    interface ProcessEnv {
      api_key: string;
      api_url: string;
      embedding_model: string;
      chat_model: string;
      rerank_model: string;
    }
  }
}
export {};
