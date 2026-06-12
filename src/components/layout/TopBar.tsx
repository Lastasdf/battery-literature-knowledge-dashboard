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
    { label: "文献导入", state: `${papers.length} 篇` },
    { label: "要点提取", state: `${metrics.totalEntries} 条` },
    { label: "条目整理", state: metrics.needsRevision > 0 ? `${metrics.needsRevision} 修订` : "待整理" },
    { label: "专家复核", state: `${metrics.pendingReview} 待复核` },
    { label: "知识展示", state: `${metrics.storedInLibrary} 入库` },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto grid max-w-[1680px] gap-4 px-6 py-5 xl:grid-cols-[minmax(460px,1fr)_minmax(520px,0.82fr)_auto] xl:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <div
            aria-hidden="true"
            className="flex h-14 w-9 flex-none flex-col overflow-hidden rounded-md border border-line bg-ledger"
          >
            <span className="h-1/3 border-b border-line bg-navy" />
            <span className="h-1/3 border-b border-line bg-steel" />
            <span className="h-1/3 bg-separator/70" />
          </div>
          <div className="min-w-0 py-0.5">
            <p className="ledger-label leading-4">论文知识工作台</p>
            <h1 className="mt-0.5 truncate text-xl font-semibold leading-[1.25] text-ink 2xl:text-2xl">
              电池文献知识整理与复核工作台
            </h1>
            <p className="mt-1 truncate text-sm leading-5 text-graphite">
              面向电池研发论文的知识提取、专家复核与原文依据追溯演示框架
            </p>
          </div>
        </div>

        <nav aria-label="处理流程" className="grid overflow-hidden rounded-lg border border-line bg-note md:grid-cols-5">
          {flowSteps.map((step, index) => (
            <div
              className={`min-w-0 border-line px-3 py-2.5 ${
                index < flowSteps.length - 1 ? "border-b md:border-b-0 md:border-r" : ""
              }`}
              key={step.label}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-semibold text-steel">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <span className="rounded-full border border-line bg-white px-1.5 py-0.5 text-[10px] font-medium text-graphite">
                  {step.state}
                </span>
              </div>
              <p className="mt-1 truncate text-xs font-semibold text-ink">{step.label}</p>
            </div>
          ))}
        </nav>

        <div className="grid min-w-[330px] justify-items-end gap-2">
          <div className="control-shell grid w-full grid-cols-3 gap-1">
            <button
              className={`segment-button ${activeView === "paper" ? "segment-button-active" : ""}`}
              onClick={() => onChangeView("paper")}
              type="button"
            >
              <LayoutDashboard aria-hidden="true" size={15} />
              文献工作台
            </button>
            <button
              className={`segment-button ${activeView === "entries" ? "segment-button-active" : ""}`}
              onClick={() => onChangeView("entries")}
              type="button"
            >
              <ListChecks aria-hidden="true" size={15} />
              条目整理
            </button>
            <button
              className={`segment-button ${activeView === "library" ? "segment-button-active" : ""}`}
              onClick={() => onChangeView("library")}
              type="button"
            >
              <Database aria-hidden="true" size={15} />
              知识库
            </button>
          </div>
          <div className="flex w-full items-center justify-end gap-2">
            <span className="status-badge border-cyan-200 bg-ice text-navy">演示框架</span>
            <button className="button-primary min-w-[126px]" type="button" onClick={onAddPaper}>
              <FilePlus2 aria-hidden="true" size={18} />
              添加论文
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
