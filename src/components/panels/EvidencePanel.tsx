import type { KnowledgeEntry, Paper } from "../../data/types";

interface EvidencePanelProps {
  selectedEntry: KnowledgeEntry;
  selectedPaper: Paper;
}

export default function EvidencePanel({ selectedEntry, selectedPaper }: EvidencePanelProps) {
  return (
    <section className="dashboard-section overflow-hidden">
      <div className="section-header">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="ledger-label">证据槽位</p>
            <h2 className="section-heading mt-1">原文依据追溯</h2>
          </div>
          <span className="status-badge border-[#b8dce0] bg-ice text-navy">预留接口</span>
        </div>
        <p className="mt-2 text-sm leading-6 text-graphite">
          每条入库知识都应绑定来源论文、原文片段和页码位置，用于专家回看和设计依据追溯。
        </p>
      </div>

      <div className="space-y-4 p-4">
        <div className="rounded-lg border border-cyan-200 bg-ice p-4">
          <p className="ledger-label">当前知识条目</p>
          <h3 className="mt-2 text-base font-semibold text-ink">{selectedEntry.title}</h3>
          <p className="mt-2 text-sm leading-6 text-navy">
            {selectedEntry.entityA}{" "}
            <span className="font-semibold text-separator">{selectedEntry.relationLabel}</span>{" "}
            {selectedEntry.entityB}
          </p>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="ledger-label">原文片段</p>
              <p className="mt-2 text-sm font-semibold text-ink">等待论文解析结果写入</p>
            </div>
            <span className="status-badge border-amber-200 bg-white text-amber-700">待补充</span>
          </div>
          <p className="mt-3 text-sm leading-6 text-amber-800">
            接入真实 PDF 解析后，这里展示与当前知识条目对应的句子、段落或页码位置。
          </p>
        </div>

        <div className="rounded-lg border border-line bg-white">
          <dl className="divide-y divide-line text-sm">
            <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 px-4 py-3">
              <dt className="text-graphite">来源论文</dt>
              <dd className="font-medium leading-5 text-ink">{selectedPaper.title}</dd>
            </div>
            <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 px-4 py-3">
              <dt className="text-graphite">原文依据</dt>
              <dd className="font-medium text-ink">{selectedEntry.evidence}</dd>
            </div>
            <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 px-4 py-3">
              <dt className="text-graphite">页码 / 段落</dt>
              <dd className="font-medium text-ink">{selectedEntry.sourceLocation}</dd>
            </div>
            <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 px-4 py-3">
              <dt className="text-graphite">复核状态</dt>
              <dd>
                <span className="status-badge border-slate-200 bg-note text-graphite">
                  {selectedEntry.reviewStatus}
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
