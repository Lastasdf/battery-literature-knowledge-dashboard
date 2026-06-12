import {
  knowledgeBaseBuckets,
  knowledgeEntries,
  knowledgeGraphEdges,
  knowledgeGraphNodes,
  papers,
  reviewChecklist,
  targetSchema,
} from "../data/mockData";
import type { KnowledgeDataset, KnowledgeEntry, Paper } from "../data/types";

export interface KnowledgeSource {
  loadDataset: () => KnowledgeDataset;
  extractEntriesForPaper?: (paperId: string) => Promise<KnowledgeEntry[]>;
  importPapers?: (files: File[]) => Promise<Paper[]>;
  saveEntry?: (entry: KnowledgeEntry) => Promise<KnowledgeEntry>;
  deleteEntry?: (entryId: string) => Promise<void>;
  deletePaper?: (paperId: string) => Promise<void>;
  buildKnowledgeView?: (entries: KnowledgeEntry[]) => Promise<{
    nodes: KnowledgeDataset["knowledgeGraphNodes"];
    edges: KnowledgeDataset["knowledgeGraphEdges"];
  }>;
}

function cloneDataset(): KnowledgeDataset {
  return {
    papers: papers.map((paper) => ({
      ...paper,
      expectedSignals: [...paper.expectedSignals],
    })),
    targetSchema: targetSchema.map((item) => ({ ...item })),
    knowledgeEntries: knowledgeEntries.map((entry) => ({ ...entry })),
    reviewChecklist: reviewChecklist.map((item) => ({ ...item })),
    knowledgeBaseBuckets: knowledgeBaseBuckets.map((bucket) => ({ ...bucket })),
    knowledgeGraphNodes: knowledgeGraphNodes.map((node) => ({
      ...node,
      position: { ...node.position },
    })),
    knowledgeGraphEdges: knowledgeGraphEdges.map((edge) => ({ ...edge })),
  };
}

export const mockKnowledgeSource: KnowledgeSource = {
  loadDataset: cloneDataset,
};

// Replace this export with an API-backed implementation when real extraction data is available.
export const activeKnowledgeSource: KnowledgeSource = mockKnowledgeSource;

