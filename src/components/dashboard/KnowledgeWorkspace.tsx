import { CheckCircle2, Database, ListChecks, SearchCheck } from "lucide-react";
import type { KnowledgeEntry, Paper } from "../../data/types";
import { getStatusClass } from "../../utils/knowledgeState";

interface KnowledgeWorkspaceProps {
  entries: KnowledgeEntry[];
  selectedEntry?: KnowledgeEntry;
  selectedPaper: Paper;
  onOpenEntries: () => void;
  onSelectEntry: (entry: KnowledgeEntry) => void;
}

export default function KnowledgeWorkspace({
  entries,
  onOpenEntries,
  selectedEntry,
  selectedPaper,
  onSelectEntry,
}: KnowledgeWorkspaceProps) {
  const stageNotes = [
    { label: "当前范围", value: `${entries.length} 条候选` },
    { label: "复核重点", value: "术语 / 表述 / 依据" },
    { label: "入库条件", value: "确认后沉淀" },
  ];

  return (
    <section className="grid gap-5">
      <div className="dashboard-section overflow-hidden">
        <div className="section-header">
          <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-start 2xl:justify-between">
            <div>
              <p className="ledger-label">单篇论文工作区</p>
              <h2 className="mt-1 text-lg font-semibold text-ink">{selectedPaper.title}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-graphite">
                保留当前论文的来源上下文。选中条目会同步到右侧复核面板，也可进入条目整理页集中修改。
              </p>
            </div>
            <div className="grid min-w-[390px] gap-3">
              <div className="quiet-card grid overflow-hidden">
                {stageNotes.map((item, index) => (
                  <div
                    className={`grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5 ${
                      index < stageNotes.length - 1 ? "border-b border-line" : ""
                    }`}
                    key={item.label}
                  >
                    <p className="ledger-label">{item.label}</p>
                    <p className="truncate text-xs font-semibold text-ink">{item.value}</p>
                  </div>
                ))}
              </div>
              <button
                className="button-secondary justify-self-end px-3 py-2 text-xs"
                onClick={onOpenEntries}
                type="button"
              >
                <ListChecks aria-hidden="true" size={15} />
                进入条目整理
              </button>
            </div>
          </div>
        </div>

        <div className="border-b border-line bg-note px-5 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-graphite">
            <span className="ledger-label mr-1">当前论文</span>
            <span className="rounded-[4px] border border-line bg-white px-2 py-1 font-medium text-ink">
              {selectedPaper.direction}
            </span>
            <span className="rounded-[4px] border border-line bg-white px-2 py-1 font-medium text-ink">
              {selectedPaper.status}
            </span>
            <span className="rounded-[4px] border border-line bg-white px-2 py-1 font-medium text-ink">
              {selectedPaper.checkStatus}
            </span>
            <span className="rounded-[4px] border border-line bg-white px-2 py-1 font-medium text-ink">
              候选条目 {entries.length}
            </span>
          </div>
        </div>

        <div className="grid gap-5 p-5 2xl:grid-cols-2">
          {entries.map((entry) => {
            const isSelected = entry.id === selectedEntry?.id;

            return (
              <button
                className={`entry-card ${isSelected ? "entry-card-selected" : "border-line"}`}
                key={entry.id}
                onClick={() => onSelectEntry(entry)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="ledger-label">{entry.knowledgeType}</p>
                    <h3 className="mt-1 text-base font-semibold leading-6 text-ink">{entry.title}</h3>
                  </div>
                  <span className={`status-badge shrink-0 ${getStatusClass(entry.extractionStatus)}`}>
                    {entry.extractionStatus}
                  </span>
                </div>

                <div className="quiet-card mt-4 grid gap-2 p-3">
                  <div className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 rounded-md bg-white px-3 py-2 text-xs">
                    <span className="ledger-label">研究对象</span>
                    <span className="font-medium text-ink">{entry.entityA}</span>
                  </div>
                  <div className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 rounded-md bg-white px-3 py-2 text-xs">
                    <span className="ledger-label">知识表述</span>
                    <span className="font-semibold text-separator">{entry.relationLabel}</span>
                  </div>
                  <div className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 rounded-md bg-white px-3 py-2 text-xs">
                    <span className="ledger-label">关联结果</span>
                    <span className="font-medium text-ink">{entry.entityB}</span>
                  </div>
                </div>

                <div className="mt-4 grid gap-2.5 text-xs text-graphite">
                  <div className="flex items-center gap-2">
                    <SearchCheck aria-hidden="true" size={14} />
                    <span>原文依据：{entry.evidence}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 aria-hidden="true" size={14} />
                    <span>专家复核：{entry.reviewStatus}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Database aria-hidden="true" size={14} />
                    <span>知识库状态：{entry.libraryStatus}</span>
                  </div>
                </div>
              </button>
            );
          })}

          {entries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-line bg-note px-5 py-10 text-center 2xl:col-span-2">
              <p className="text-sm font-semibold text-ink">当前论文暂无候选条目</p>
              <p className="mt-2 text-sm leading-6 text-graphite">
                完成论文解析后，本区域将展示该论文对应的候选知识条目。
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
