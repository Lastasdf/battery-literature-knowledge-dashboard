import type { KnowledgeEntry } from "../data/types";

export interface KnowledgeMetrics {
  totalEntries: number;
  pendingReview: number;
  needsRevision: number;
  readyForLibrary: number;
  storedInLibrary: number;
  evidencePending: number;
  entryCountByPaperId: Record<string, number>;
}

export function isPendingReview(entry: KnowledgeEntry) {
  return entry.reviewStatus === "待专家复核" || entry.reviewStatus === "待复核";
}

export function isReadyForLibrary(entry: KnowledgeEntry) {
  return entry.reviewStatus === "已通过" && entry.libraryStatus !== "已入库";
}

export function getKnowledgeMetrics(entries: KnowledgeEntry[]): KnowledgeMetrics {
  return entries.reduce<KnowledgeMetrics>(
    (metrics, entry) => {
      metrics.totalEntries += 1;
      metrics.entryCountByPaperId[entry.paperId] =
        (metrics.entryCountByPaperId[entry.paperId] ?? 0) + 1;

      if (isPendingReview(entry)) {
        metrics.pendingReview += 1;
      }

      if (entry.reviewStatus === "需修订") {
        metrics.needsRevision += 1;
      }

      if (isReadyForLibrary(entry)) {
        metrics.readyForLibrary += 1;
      }

      if (entry.libraryStatus === "已入库") {
        metrics.storedInLibrary += 1;
      }

      if (entry.evidence === "待补充") {
        metrics.evidencePending += 1;
      }

      return metrics;
    },
    {
      totalEntries: 0,
      pendingReview: 0,
      needsRevision: 0,
      readyForLibrary: 0,
      storedInLibrary: 0,
      evidencePending: 0,
      entryCountByPaperId: {},
    }
  );
}
