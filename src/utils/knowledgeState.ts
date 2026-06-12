import type { KnowledgeEntry, Paper } from "../data/types";

export function getStatusClass(status: string) {
  if (status === "已通过" || status === "已入库") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "需修订") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  if (
    status === "待专家复核" ||
    status === "待复核" ||
    status === "待补充" ||
    status === "待提取"
  ) {
    return "border-cyan-200 bg-ice text-navy";
  }

  return "border-slate-200 bg-note text-graphite";
}

export function findPaperForEntry(papers: Paper[], entry?: KnowledgeEntry) {
  return papers.find((paper) => paper.id === entry?.paperId);
}

export function getEntryRelationText(entry: KnowledgeEntry) {
  return `${entry.entityA} ${entry.relationLabel} ${entry.entityB}`;
}

export function normalizeEntryPatch(
  entry: KnowledgeEntry,
  patch: Partial<KnowledgeEntry>
): Partial<KnowledgeEntry> {
  const nextEntry = { ...entry, ...patch };

  if (nextEntry.libraryStatus === "已入库") {
    return { ...patch, reviewStatus: "已通过" };
  }

  if (nextEntry.reviewStatus === "需修订") {
    return { ...patch, libraryStatus: "未入库" };
  }

  return patch;
}

export function syncPapersWithEntries(papers: Paper[], entries: KnowledgeEntry[]): Paper[] {
  return papers.map((paper) => {
    const paperEntries = entries.filter((entry) => entry.paperId === paper.id);

    if (!paperEntries.length) {
      return {
        ...paper,
        checkStatus: "待专家复核",
        libraryStatus: "未入库",
      };
    }

    const hasRevision = paperEntries.some((entry) => entry.reviewStatus === "需修订");
    const allApproved = paperEntries.every((entry) => entry.reviewStatus === "已通过");
    const allStored = paperEntries.every((entry) => entry.libraryStatus === "已入库");
    const hasReadyForLibrary = paperEntries.some(
      (entry) => entry.reviewStatus === "已通过" && entry.libraryStatus !== "已入库"
    );

    const checkStatus: Paper["checkStatus"] = hasRevision
      ? "需修订"
      : allApproved
        ? "已通过"
        : "待专家复核";
    const libraryStatus: Paper["libraryStatus"] = allStored
      ? "已入库"
      : hasReadyForLibrary
        ? "待入库"
        : "未入库";

    return {
      ...paper,
      checkStatus,
      libraryStatus,
    };
  });
}

