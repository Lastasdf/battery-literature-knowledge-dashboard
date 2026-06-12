import { BookOpen, Database, LayoutList, ListChecks, ShieldCheck } from "lucide-react";
import type { Paper } from "../../data/types";
import type { KnowledgeMetrics } from "../../utils/knowledgeMetrics";

interface DashboardSummaryProps {
  metrics: KnowledgeMetrics;
  onOpenEntries: () => void;
  onOpenLibrary: () => void;
  papers: Paper[];
}

export default function DashboardSummary({
  metrics,
  onOpenEntries,
  onOpenLibrary,
  papers,
}: DashboardSummaryProps) {
  const actionHint =
    metrics.readyForLibrary > 0
      ? `${metrics.readyForLibrary} 条已通过复核，可进入知识库`
      : metrics.pendingReview > 0
        ? "先完成待复核条目，再进入知识库沉淀"
        : "添加论文后开始整理候选知识条目";

  const summaryItems = [
    {
      eyebrow: "文献准备",
      label: "论文队列",
      value: papers.length,
      hint: "按单篇论文进入整理",
      icon: BookOpen,
    },
    {
      eyebrow: "条目结构",
      label: "候选条目",
      value: metrics.totalEntries,
      hint: "用于演示条目整理流程",
      icon: LayoutList,
    },
    {
      eyebrow: "质量复核",
      label: "待专家复核",
      value: metrics.pendingReview,
      hint: "术语、表述、原文依据待核对",
      icon: ShieldCheck,
    },
    {
      eyebrow: "知识沉淀",
      label: "已入库知识",
      value: metrics.storedInLibrary,
      hint: "通过复核后加入",
      icon: Database,
    },
  ];

  return (
    <section aria-label="Dashboard 摘要" className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {summaryItems.map((item) => (
          <article className="dashboard-section overflow-hidden p-4" key={item.label}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-note text-navy">
                  <item.icon aria-hidden="true" size={17} />
                </span>
                <div>
                  <p className="ledger-label">{item.eyebrow}</p>
                  <h2 className="mt-2 text-sm font-semibold text-ink">{item.label}</h2>
                </div>
              </div>
              <span className="rounded-md border border-cyan-200 bg-ice px-3 py-2 text-2xl font-semibold leading-none text-navy">
                {item.value}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-graphite">{item.hint}</p>
          </article>
        ))}
      </div>

      <div className="dashboard-section grid gap-4 px-5 py-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
        <div>
          <p className="ledger-label">当前建议</p>
          <p className="mt-1 text-sm font-semibold text-ink">{actionHint}</p>
          <p className="mt-1 text-xs leading-5 text-graphite">
            单篇工作区用于查看来源上下文；全量条目页用于批量修订、删除和入库。
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button className="button-secondary" onClick={onOpenEntries} type="button">
            <ListChecks aria-hidden="true" size={17} />
            整理条目
          </button>
          <button className="button-primary" onClick={onOpenLibrary} type="button">
            <Database aria-hidden="true" size={17} />
            知识库
          </button>
        </div>
      </div>
    </section>
  );
}
