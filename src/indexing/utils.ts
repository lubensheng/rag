import { Matrix } from "ml-matrix";

function vecNorm(v: number[]): number {
  return Math.sqrt(v.reduce((sum, x) => sum + x * x, 0));
}

/**
 * 批量余弦相似度
 * @param docMatrix Matrix [n, dim] 所有文档向量，一行一个chunk
 * @param query 可以是 number[] 或者 Matrix(1, dim)
 * @returns 对应每一行的相似度数组
 */
export function cosineSimilarity(
  docMatrix: Matrix,
  query: number[] | Matrix,
): number[] {
  let qArr: number[];
  if (query instanceof Matrix) {
    if (query.rows !== 1) throw new Error("query 必须是单行向量");
    qArr = query.getRow(0);
  } else {
    qArr = query;
  }

  const qNorm = vecNorm(qArr);
  // 构造 (1, dim) 然后转置 => (dim, 1)
  const qMatT = new Matrix([qArr]).transpose();

  // 内积：[n, dim] @ [dim, 1] => [n, 1]
  const inner = docMatrix.mmul(qMatT);
  const innerArr = inner.getColumn(0);

  const normVecs: number[] = [];
  for (let i = 0; i < docMatrix.rows; i++) {
    normVecs.push(vecNorm(docMatrix.getRow(i)));
  }

  return innerArr.map((dot, i) => {
    const denom = normVecs[i]! * qNorm;
    return denom === 0 ? 0 : dot / denom;
  });
}

//
export function topK(
  scores: number[],
  k: number,
): Array<{ index: number; score: number }> {
  return scores
    .map((score, index) => ({ index, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
