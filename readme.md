# 本工程是基于node ts 实现的一个简易的rag 项目

1. 使用的话需要在当前目录下加一个.env 目录放你的apiurl 和api key等
2. api_key=你的apikey
3. api_url=api的url
4. embedding_model=embedding模型
5. chat_model=对话模型
6. rerank_model=rerank模型

- 输入这个进入对话 `npm run dev -- --chat` 会根据对话内容筛选对应的文章， generation类是生成对话的，然后你把筛选到的文章还有问题放进上下文就可以就行了
