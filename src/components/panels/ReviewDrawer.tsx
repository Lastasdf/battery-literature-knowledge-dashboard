import { Check, Database, Library, ListChecks, SquarePen } from "lucide-react";
import type { KnowledgeEntry, Paper, ReviewChecklistItem } from "../../data/types";
import { getStatusClass } from "../../utils/knowledgeState";

interface ReviewDrawerProps {
  entry: KnowledgeEntry;
  paper: Paper;
  checklist: ReviewChecklistItem[];
  onApprove: (entryId: string) => void;
  onAddToLibrary: (entryId: string) => void;
  onOpenEntries: () => void;
  onOpenLibrary: () => void;
  onRevise: (entryId: string) => void;
}

export default function ReviewDrawer({
  entry,
  paper,
  checklist,
  onApprove,
  onAddToLibrary,
  onOpenEntries,
  onOpenLibrary,
  onRevise,
}: ReviewDrawerProps) {
  const canAddToLibrary = entry.reviewStatus === "已通过";
  const isInLibrary = entry.libraryStatus === "已入库";

  return (
    <section className="dashboard-section overflow-hidden">
      <div className="section-header">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="ledger-label">复核面板</p>
            <h2 className="section-heading mt-1">专家复核</h2>
          </div>
          <span className={`status-badge ${getStatusClass(entry.reviewStatus)}`}>
            {entry.reviewStatus}
          </span>
        </div>
        <p className="mt-2 text-sm leading-6 text-graphite">
          候选条目通过专家复核后，才进入知识库。当前操作仅用于展示复核流程。
        </p>
      </div>

      <div className="space-y-4 p-4">
        <div className="rounded-lg border border-cyan-200 bg-ice p-4">
          <p className="ledger-label">当前条目</p>
          <h3 className="mt-2 text-base font-semibold text-ink">{entry.title}</h3>
          <p className="mt-2 text-sm leading-6 text-graphite">{entry.note}</p>
          <p className="mt-3 text-xs leading-5 text-graphite">来源论文：{paper.title}</p>

          <div className="mt-3 rounded-md border border-cyan-200 bg-white/80 p-3">
            <p className="ledger-label">知识表述</p>
            <p className="mt-2 text-sm leading-6 text-navy">
              {entry.entityA}{" "}
              <span className="font-semibold text-separator">{entry.relationLabel}</span>{" "}
              {entry.entityB}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-line bg-white">
          {checklist.map((item) => (
            <div className="border-b border-line px-3 py-2.5 last:border-b-0" key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-ink">{item.label}</p>
                <span className="status-badge border-slate-200 bg-white text-graphite">
                  {item.status}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-graphite">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-line pt-4">
          <button className="button-secondary px-2 text-xs" type="button" onClick={() => onApprove(entry.id)}>
            <Check aria-hidden="true" size={16} />
            确认通过
          </button>
          <button className="button-secondary px-2 text-xs" type="button" onClick={() => onRevise(entry.id)}>
            <SquarePen aria-hidden="true" size={16} />
            标记修订
          </button>
          <button
            className={`button-primary px-2 text-xs ${
              canAddToLibrary && !isInLibrary ? "" : "cursor-not-allowed opacity-50"
            }`}
            disabled={!canAddToLibrary || isInLibrary}
            type="button"
            onClick={() => onAddToLibrary(entry.id)}
          >
            <Library aria-hidden="true" size={16} />
            {isInLibrary ? "已入库" : "加入知识库"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-lg border border-line bg-note p-2">
          <button className="button-secondary px-2 text-xs" onClick={onOpenEntries} type="button">
            <ListChecks aria-hidden="true" size={16} />
            整理全部条目
          </button>
          <button className="button-secondary px-2 text-xs" onClick={onOpenLibrary} type="button">
            <Database aria-hidden="true" size={16} />
            查看知识库
          </button>
        </div>
      </div>
    </section>
  );
}
