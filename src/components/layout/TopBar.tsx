import { Database, FilePlus2, LayoutDashboard, ListChecks } from "lucide-react";
import type { Paper } from "../../data/types";
import type { KnowledgeMetrics } from "../../utils/knowledgeMetrics";

interface TopBarProps {
  activeView: "paper" | "entries" | "library";
  metrics: KnowledgeMetrics;
  papers: Paper[];
  onAddPaper: () => void;
  onChangeView: (view: "paper" | "entries" | "library") => void;
}

export default function TopBar({
  activeView,
  metrics,
  papers,
  onAddPaper,
  onChangeView,
}: TopBarProps) {
  const flowSteps = [
    { label: "论文队列", state: `${papers.length} 篇` },
    { label: "候选条目", state: `${metrics.totalEntries} 条` },
    { label: "人工整理", state: metrics.needsRevision > 0 ? `${metrics.needsRevision} 需修订` : "待筛选" },
    { label: "专家复核", state: `${metrics.pendingReview} 待复核` },
    { label: "知识库", state: `${metrics.storedInLibrary} 已入库` },
  ];

  const viewTabs = [
    { id: "paper" as const, label: "文献工作台", icon: LayoutDashboard },
    { id: "entries" as const, label: "条目整理", icon: ListChecks },
    { id: "library" as const, label: "知识库", icon: Database },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto grid max-w-[1680px] gap-3 px-8 py-3">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <div
              aria-hidden="true"
              className="grid h-14 w-10 flex-none grid-rows-3 overflow-hidden rounded-lg border border-line bg-[#f7fbfd] shadow-sm"
            >
              <span className="bg-navy" />
              <span className="bg-[#356485]" />
              <span className="bg-separator" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="ledger-label leading-4">电池文献知识工作台</p>
                <span className="rounded-full border border-line bg-note px-2 py-0.5 text-[11px] font-semibold text-steel">
                  演示框架
                </span>
              </div>
              <h1 className="mt-1 text-[22px] font-semibold leading-tight text-ink">
                电池文献知识整理与复核工作台
              </h1>
              <p className="mt-1 max-w-4xl text-sm leading-5 text-graphite">
                用于展示论文导入、候选条目整理、人工复核和知识库沉淀的前端流程，真实提取接口后续接入。
              </p>
            </div>
          </div>

          <div className="grid min-w-[360px] gap-2 justify-self-end">
            <div className="flex items-center justify-end gap-2">
              <span className="status-badge border-[#b8dce0] bg-ice text-navy">
                PDF 单选 / 多选
              </span>
              <button className="button-primary min-w-[138px]" type="button" onClick={onAddPaper}>
                <FilePlus2 aria-hidden="true" size={18} />
                添加论文
              </button>
            </div>
            <p className="text-right text-xs leading-5 text-graphite">
              当前修改会同步到单篇工作台、条目整理和知识库视图。
            </p>
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-center">
          <nav aria-label="处理流程" className="grid overflow-hidden rounded-lg border border-line bg-note xl:grid-cols-5">
            {flowSteps.map((step, index) => (
              <div
                className={`min-w-0 border-line px-4 py-2.5 ${
                  index < flowSteps.length - 1 ? "border-r" : ""
                }`}
                key={step.label}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] font-semibold text-steel">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[10px] font-semibold text-graphite">
                    {step.state}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-xs font-semibold text-ink">{step.label}</p>
              </div>
            ))}
          </nav>

          <div className="control-shell grid grid-cols-3 gap-1">
            {viewTabs.map((tab) => (
              <button
                className={`segment-button ${activeView === tab.id ? "segment-button-active" : ""}`}
                key={tab.id}
                onClick={() => onChangeView(tab.id)}
                type="button"
              >
                <tab.icon aria-hidden="true" size={15} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
