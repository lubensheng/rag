export type Setting = {
  // 解析模型
  parseModel: string;
  // 视图模型
  visionMode: string;
};

/**
 * @fileName 文件名称带后缀
 * @text 文件内容 切块后的
 * @vector 向量
 * @model embedding模型
 */
export type Chunk = {
  fileName: string;
  text: string;
  vector: number[];
  model: string;
};
