export type PaperStatus = "待提取" | "待整理";
export type WorkStatus = "待完善" | "待补充" | "示例占位" | "待复核" | "待生成" | "待建立";
export type ReviewStatus = "待专家复核" | "待复核" | "已通过" | "需修订";
export type LibraryStatus = "未入库" | "待入库" | "已入库" | "待建立";

export interface Paper {
  id: string;
  title: string;
  direction: string;
  status: PaperStatus;
  checkStatus: ReviewStatus;
  libraryStatus: LibraryStatus;
  nextStep: string;
  note: string;
  extractionFocus: string;
  expectedSignals: string[];
}

export interface TargetSchemaItem {
  id: string;
  name: string;
  status: WorkStatus;
  description: string;
}

export interface KnowledgeEntry {
  id: string;
  paperId: string;
  title: string;
  knowledgeType: string;
  entityA: string;
  relation: string;
  relationLabel: string;
  entityB: string;
  evidence: string;
  sourceLocation: string;
  extractionStatus: WorkStatus;
  reviewStatus: ReviewStatus;
  libraryStatus: LibraryStatus;
  note: string;
}

export interface ReviewChecklistItem {
  id: string;
  label: string;
  status: WorkStatus;
  description: string;
}

export interface KnowledgeBaseBucket {
  id: string;
  label: string;
  status: WorkStatus | LibraryStatus;
  description: string;
}

export interface KnowledgeGraphNode {
  id: string;
  label: string;
  category: string;
  status: WorkStatus | LibraryStatus;
  description: string;
  position: {
    x: number;
    y: number;
  };
}

export interface KnowledgeGraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface KnowledgeDataset {
  papers: Paper[];
  targetSchema: TargetSchemaItem[];
  knowledgeEntries: KnowledgeEntry[];
  reviewChecklist: ReviewChecklistItem[];
  knowledgeBaseBuckets: KnowledgeBaseBucket[];
  knowledgeGraphNodes: KnowledgeGraphNode[];
  knowledgeGraphEdges: KnowledgeGraphEdge[];
}

