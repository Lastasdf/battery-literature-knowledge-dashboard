import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { Paper, TargetSchemaItem } from "../../data/types";
import { getStatusClass } from "../../utils/knowledgeState";

interface SidebarProps {
  entryCountByPaperId: Record<string, number>;
  papers: Paper[];
  selectedPaper: Paper;
  targetSchema: TargetSchemaItem[];
  canDeletePaper: boolean;
  onRequestDeletePaper: (paper: Paper) => void;
  onSelectPaper: (paper: Paper) => void;
}

const filters = ["全部", "待提取", "待复核", "未入库"] as const;
type Filter = (typeof filters)[number];

export default function Sidebar({
  entryCountByPaperId,
  papers,
  selectedPaper,
  targetSchema,
  canDeletePaper,
  onRequestDeletePaper,
  onSelectPaper,
}: SidebarProps) {
  const [activeFilter, setActiveFilter] = useState<Filter>("全部");

  const filterOptions = useMemo(
    () =>
      filters.map((filter) => ({
        label: filter,
        count:
          filter === "全部"
            ? papers.length
            : filter === "待提取"
              ? papers.filter((paper) => paper.status === "待提取").length
              : filter === "待复核"
                ? papers.filter((paper) => paper.checkStatus === "待专家复核").length
                : papers.filter((paper) => paper.libraryStatus === "未入库").length,
      })),
    [papers]
  );

  const visiblePapers = useMemo(() => {
    if (activeFilter === "待提取") {
      return papers.filter((paper) => paper.status === "待提取");
    }

    if (activeFilter === "待复核") {
      return papers.filter((paper) => paper.checkStatus === "待专家复核");
    }

    if (activeFilter === "未入库") {
      return papers.filter((paper) => paper.libraryStatus === "未入库");
    }

    return papers;
  }, [activeFilter, papers]);

  return (
    <aside className="grid min-w-0 gap-5 xl:sticky xl:top-[190px] xl:self-start">
      <section className="dashboard-section overflow-hidden">
        <div className="section-header">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="ledger-label">论文列表</p>
              <h2 className="section-heading mt-1">论文处理队列</h2>
            </div>
            <span className="status-badge border-slate-200 bg-note text-graphite">
              {visiblePapers.length} 篇
            </span>
          </div>

          <div className="control-shell mt-4 grid grid-cols-2 gap-1">
            {filterOptions.map((filter) => (
              <button
                className={`segment-button justify-between ${activeFilter === filter.label ? "segment-button-active" : ""}`}
                key={filter.label}
                onClick={() => setActiveFilter(filter.label)}
                type="button"
              >
                <span>{filter.label}</span>
                <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] text-steel">
                  {filter.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2 p-3">
          {visiblePapers.map((paper) => {
            const isSelected = paper.id === selectedPaper.id;
            const entryCount = entryCountByPaperId[paper.id] ?? 0;

            return (
              <button
                className={`rounded-md border p-3 text-left transition hover:border-steel hover:bg-ledger ${
                  isSelected
                    ? "border-separator bg-ice shadow-[inset_3px_0_0_#168d8f]"
                    : "border-line bg-white"
                }`}
                key={paper.id}
                onClick={() => onSelectPaper(paper)}
                type="button"
              >
                <p className="text-sm font-semibold leading-5 text-ink">{paper.title}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="truncate text-xs text-graphite">{paper.direction}</p>
                  <span className="rounded-[4px] border border-line bg-note px-1.5 py-0.5 text-[10px] font-semibold text-steel">
                    条目 {entryCount}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className={`status-badge px-1.5 py-0.5 text-[10px] ${getStatusClass(paper.status)}`}>
                    {paper.status}
                  </span>
                  <span
                    className={`status-badge px-1.5 py-0.5 text-[10px] ${getStatusClass(
                      paper.checkStatus
                    )}`}
                  >
                    {paper.checkStatus}
                  </span>
                  <span
                    className={`status-badge px-1.5 py-0.5 text-[10px] ${getStatusClass(
                      paper.libraryStatus
                    )}`}
                  >
                    {paper.libraryStatus}
                  </span>
                </div>
                <div className="mt-3 rounded-[5px] border border-line bg-note px-2.5 py-2">
                  <p className="text-xs leading-5 text-graphite">{paper.nextStep}</p>
                </div>
              </button>
            );
          })}

          {visiblePapers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-line bg-note px-4 py-8 text-center">
              <p className="text-sm font-semibold text-ink">暂无符合条件的论文</p>
              <p className="mt-2 text-xs leading-5 text-graphite">可切换筛选条件，或添加新的 PDF 论文。</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="dashboard-section overflow-hidden">
        <div className="section-header">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="ledger-label">当前文献</p>
              <h2 className="section-heading mt-1">本篇提取重点</h2>
            </div>
            <button
              className={`button-danger px-2.5 py-1.5 text-xs ${
                canDeletePaper ? "" : "cursor-not-allowed opacity-50"
              }`}
              disabled={!canDeletePaper}
              onClick={() => onRequestDeletePaper(selectedPaper)}
              title={canDeletePaper ? "删除当前论文" : "至少保留一篇论文"}
              type="button"
            >
              <Trash2 aria-hidden="true" size={14} />
              删除
            </button>
          </div>
        </div>

        <div className="grid gap-3 p-3">
          <div className="grid grid-cols-2 overflow-hidden rounded-md border border-line bg-white text-xs">
            <div className="border-r border-line px-3 py-2">
              <p className="ledger-label">候选条目</p>
              <p className="mt-1 font-semibold text-navy">{entryCountByPaperId[selectedPaper.id] ?? 0}</p>
            </div>
            <div className="px-3 py-2">
              <p className="ledger-label">处理状态</p>
              <p className="mt-1 font-semibold text-ink">{selectedPaper.status}</p>
            </div>
          </div>
          <div className="rounded-md border border-line bg-note p-3">
            <p className="text-xs leading-5 text-graphite">{selectedPaper.extractionFocus}</p>
          </div>
          <div className="grid gap-2">
            {selectedPaper.expectedSignals.map((signal) => (
              <div
                className="rounded-md border border-line bg-white px-3 py-2 text-xs leading-5 text-ink"
                key={signal}
              >
                {signal}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-section overflow-hidden">
        <div className="section-header">
          <p className="ledger-label">条目结构</p>
          <h2 className="section-heading mt-1">目标提取内容</h2>
        </div>

        <div className="grid gap-2 p-3">
          {targetSchema.map((item) => (
            <div className="rounded-md border border-line bg-note p-3" key={item.id}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-ink">{item.name}</p>
                <span className={`status-badge px-1.5 py-0.5 text-[10px] ${getStatusClass(item.status)}`}>
                  {item.status}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-graphite">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
