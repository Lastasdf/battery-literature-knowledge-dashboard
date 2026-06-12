import type { Paper } from "../data/types";

function normalizeTitle(fileName: string) {
  return fileName
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function createPaperId(file: File, index: number) {
  const baseName = normalizeTitle(file.name)
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-|-$/g, "");

  return `paper-import-${baseName || "untitled"}-${file.lastModified}-${index}`;
}

export function createPapersFromPdfFiles(files: File[]): Paper[] {
  return files.map((file, index) => ({
    id: createPaperId(file, index),
    title: normalizeTitle(file.name) || file.name,
    direction: "待分类",
    status: "待提取",
    checkStatus: "待专家复核",
    libraryStatus: "未入库",
    nextStep: "等待解析论文元数据，并生成候选知识条目",
    note: `由本地 PDF 添加：${file.name}`,
    extractionFocus:
      "论文已加入演示队列。后续接入真实解析后，可提取材料、实验条件、性能结果、机理说明和原文依据。",
    expectedSignals: [
      "研究对象：待解析",
      "实验条件：待解析",
      "性能结果：待解析",
      "原文依据：待解析",
    ],
  }));
}
