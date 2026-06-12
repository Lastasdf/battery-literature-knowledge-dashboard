import {
  ArrowRight,
  BookOpen,
  Database,
  GitBranch,
  Library,
  Network,
  SearchCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import type {
  KnowledgeBaseBucket,
  KnowledgeEntry,
  KnowledgeGraphEdge,
  KnowledgeGraphNode,
  Paper,
} from "../../data/types";
import { getKnowledgeMetrics, isReadyForLibrary } from "../../utils/knowledgeMetrics";
import { findPaperForEntry, getEntryRelationText, getStatusClass } from "../../utils/knowledgeState";

interface LibraryPageProps {
  buckets: KnowledgeBaseBucket[];
  entries: KnowledgeEntry[];
  graphEdges: KnowledgeGraphEdge[];
  graphNodes: KnowledgeGraphNode[];
  papers: Paper[];
  selectedEntry?: KnowledgeEntry;
  onOpenEntries: () => void;
  onOpenPaper: (entry: KnowledgeEntry) => void;
  onSelectEntry: (entry: KnowledgeEntry) => void;
}

type LibraryView = "structure" | "entries" | "modules";

function getInitialLibraryView(): LibraryView {
  if (typeof window === "undefined") {
    return "structure";
  }

  const view = new URLSearchParams(window.location.search).get("libraryView");

  if (view === "entries" || view === "modules") {
    return view;
  }

  return "structure";
}

export default function LibraryPage({
  buckets,
  entries,
  graphEdges,
  graphNodes,
  papers,
  selectedEntry,
  onOpenEntries,
  onOpenPaper,
  onSelectEntry,
}: LibraryPageProps) {
  const [activeView, setActiveView] = useState<LibraryView>(getInitialLibraryView);
  const [selectedNodeId, setSelectedNodeId] = useState("library");

  const selectedNode =
    graphNodes.find((node) => node.id === selectedNodeId) ?? graphNodes[0];
  const metrics = useMemo(() => getKnowledgeMetrics(entries), [entries]);
  const libraryEntries = useMemo(
    () => entries.filter((entry) => entry.libraryStatus === "已入库"),
    [entries]
  );
  const readyEntries = useMemo(() => entries.filter(isReadyForLibrary), [entries]);
  const selectedPaper = findPaperForEntry(papers, selectedEntry);

  const nodeLookup = useMemo(
    () => new Map(graphNodes.map((node) => [node.id, node])),
    [graphNodes]
  );

  const summaryItems = [
    {
      label: "候选条目",
      value: metrics.totalEntries,
      hint: "来自当前演示论文队列",
      icon: BookOpen,
    },
    {
      label: "待入库",
      value: metrics.readyForLibrary,
      hint: "已通过复核，等待沉淀",
      icon: SearchCheck,
    },
    {
      label: "已入库",
      value: metrics.storedInLibrary,
      hint: "当前知识库展示内容",
      icon: Database,
    },
    {
      label: "依据待补充",
      value: metrics.evidencePending,
      hint: "后续需绑定原文位置",
      icon: GitBranch,
    },
  ];

  const viewTabs: { id: LibraryView; label: string; hint: string; value: number }[] = [
    { id: "structure", label: "结构视图", hint: "实体与关系", value: graphNodes.length },
    { id: "entries", label: "条目视图", hint: "入库整理", value: entries.length },
    { id: "modules", label: "扩展视图", hint: "后续展示", value: buckets.length },
  ];
  const viewIntro: Record<LibraryView, { title: string; description: string }> = {
    structure: {
      title: "知识沉淀与结构视图",
      description:
        "当前以演示数据说明知识如何从论文条目进入可复用知识库。真实接入后可切换为图谱、条目看板或证据索引。",
    },
    entries: {
      title: "知识条目入库看板",
      description:
        "按处理状态查看条目流转，区分候选池、待入库和已入库内容，便于人工筛选和后续沉淀。",
    },
    modules: {
      title: "知识库扩展视图",
      description:
        "预留图谱、证据索引、设计约束和指标矩阵等展示形态，后续可接入真实知识库服务。",
    },
  };

  const handleChangeLibraryView = (view: LibraryView) => {
    setActiveView(view);

    const url = new URL(window.location.href);
    if (view === "structure") {
      url.searchParams.delete("libraryView");
    } else {
      url.searchParams.set("libraryView", view);
    }
    window.history.replaceState(null, "", url);
  };

  const renderSelectedEntryPanel = () => (
    <section className="dashboard-section overflow-hidden">
      <div className="section-header">
        <p className="ledger-label">当前选中条目</p>
        <h2 className="section-heading mt-1">条目上下文</h2>
      </div>

      {selectedEntry ? (
        <div className="space-y-4 p-4">
          <div className="rounded-lg border border-cyan-200 bg-ice p-4">
            <p className="ledger-label">{selectedEntry.knowledgeType}</p>
            <h3 className="mt-2 text-base font-semibold leading-6 text-ink">{selectedEntry.title}</h3>
            <p className="mt-3 text-sm leading-6 text-navy">{getEntryRelationText(selectedEntry)}</p>
          </div>
          <dl className="divide-y divide-line rounded-lg border border-line bg-white text-sm">
            <div className="grid grid-cols-[86px_minmax(0,1fr)] gap-3 px-4 py-3">
              <dt className="text-graphite">来源论文</dt>
              <dd className="font-medium leading-5 text-ink">{selectedPaper?.title ?? "待补充"}</dd>
            </div>
            <div className="grid grid-cols-[86px_minmax(0,1fr)] gap-3 px-4 py-3">
              <dt className="text-graphite">原文依据</dt>
              <dd className="font-medium text-ink">{selectedEntry.evidence}</dd>
            </div>
            <div className="grid grid-cols-[86px_minmax(0,1fr)] gap-3 px-4 py-3">
              <dt className="text-graphite">入库状态</dt>
              <dd>
                <span className={`status-badge ${getStatusClass(selectedEntry.libraryStatus)}`}>
                  {selectedEntry.libraryStatus}
                </span>
              </dd>
            </div>
          </dl>
          <div className="grid grid-cols-2 gap-2">
            <button className="button-secondary px-2 text-xs" onClick={onOpenEntries} type="button">
              整理条目
            </button>
            <button className="button-primary px-2 text-xs" onClick={() => onOpenPaper(selectedEntry)} type="button">
              回到单篇
            </button>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center">
          <Network aria-hidden="true" className="mx-auto text-steel" size={26} />
          <p className="mt-3 text-sm font-semibold text-ink">暂无选中条目</p>
          <p className="mt-2 text-sm leading-6 text-graphite">可在条目视图中选择条目查看上下文。</p>
        </div>
      )}
    </section>
  );

  const renderStructureView = () => (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_430px]">
      <div className="dashboard-section overflow-hidden">
        <div className="section-header">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="ledger-label">结构视图</p>
              <h2 className="section-heading mt-1">知识图谱预览</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-graphite">
                图谱将在真实条目完成复核并入库后生成。当前展示知识库需要承载的实体、依据和经验结构。
              </p>
            </div>
            <span className="status-badge border-cyan-200 bg-ice text-navy">预留视图</span>
          </div>
        </div>

        <div className="grid gap-5 p-5 xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="kg-canvas relative h-[560px] overflow-hidden rounded-lg border border-line">
            <svg
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              {graphEdges.map((edge) => {
                const source = nodeLookup.get(edge.source);
                const target = nodeLookup.get(edge.target);

                if (!source || !target) {
                  return null;
                }

                return (
                  <line
                    key={edge.id}
                    stroke={edge.source === selectedNodeId || edge.target === selectedNodeId ? "#2aa8a0" : "#a9bdd1"}
                    strokeDasharray={edge.source === "library" ? "0" : "3 3"}
                    strokeWidth={edge.source === selectedNodeId || edge.target === selectedNodeId ? 0.55 : 0.35}
                    x1={source.position.x}
                    x2={target.position.x}
                    y1={source.position.y}
                    y2={target.position.y}
                  />
                );
              })}
            </svg>

            {graphEdges.map((edge) => {
              const source = nodeLookup.get(edge.source);
              const target = nodeLookup.get(edge.target);

              if (!source || !target) {
                return null;
              }

              return (
                <span
                  className="absolute rounded-sm border border-line bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-steel shadow-sm"
                  key={`${edge.id}-label`}
                  style={{
                    left: `${(source.position.x + target.position.x) / 2}%`,
                    top: `${(source.position.y + target.position.y) / 2}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  {edge.label}
                </span>
              );
            })}

            {graphNodes.map((node) => {
              const isSelected = node.id === selectedNode.id;
              const isCenter = node.id === "library";

              return (
                <button
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-white text-left shadow-panel transition hover:border-separator ${
                    isCenter ? "w-44 px-4 py-4" : "w-32 px-3 py-3"
                  } ${isSelected ? "border-separator ring-2 ring-cyan-100" : "border-line"}`}
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{
                    left: `${node.position.x}%`,
                    top: `${node.position.y}%`,
                  }}
                  type="button"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-normal text-separator">
                    {node.category}
                  </p>
                  <p className={`${isCenter ? "text-base" : "text-sm"} mt-1 font-semibold leading-5 text-ink`}>
                    {node.label}
                  </p>
                  <span className={`mt-2 inline-flex ${getStatusClass(node.status)} status-badge px-1.5 py-0.5 text-[10px]`}>
                    {node.status}
                  </span>
                </button>
              );
            })}
          </div>

          <aside className="grid content-start gap-4">
            <section className="rounded-lg border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="ledger-label">节点说明</p>
                  <h3 className="mt-1 text-base font-semibold text-ink">{selectedNode.label}</h3>
                </div>
                <span className={`status-badge ${getStatusClass(selectedNode.status)}`}>
                  {selectedNode.status}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-graphite">{selectedNode.description}</p>
            </section>

            <section className="quiet-card p-4">
              <p className="ledger-label">入库原则</p>
              <div className="mt-3 grid gap-2">
                {[
                  "条目表述不超出论文原文支持范围",
                  "来源论文、原文依据和位置可追溯",
                  "专家复核通过后再进入知识库展示",
                ].map((item) => (
                  <div className="flex items-start gap-2 text-sm leading-6 text-graphite" key={item}>
                    <ArrowRight aria-hidden="true" className="mt-1 text-separator" size={14} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>

      <aside className="grid gap-5 xl:content-start">
        {renderSelectedEntryPanel()}
      </aside>
    </section>
  );

  const renderEntryBoard = () => {
    const candidateEntries = entries.filter(
      (entry) => entry.libraryStatus !== "已入库" && !isReadyForLibrary(entry)
    );
    const boardSections = [
      {
        label: "已入库",
        hint: "已通过复核，可进入知识库展示",
        entries: libraryEntries,
        badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
      },
      {
        label: "待入库",
        hint: "已通过复核，等待沉淀",
        entries: readyEntries,
        badgeClass: "border-[#b8dce0] bg-ice text-navy",
      },
      {
        label: "候选池",
        hint: "仍需复核、修订或补齐依据",
        entries: candidateEntries,
        badgeClass: "border-slate-200 bg-note text-graphite",
      },
    ];

    return (
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_430px]">
        <div className="dashboard-section overflow-hidden">
          <div className="section-header">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="ledger-label">条目视图</p>
                <h2 className="section-heading mt-1">知识库条目看板</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-graphite">
                  按处理状态查看条目流转：候选条目经人工确认后进入待入库，再沉淀为知识库内容。
                </p>
              </div>
              <button className="button-secondary shrink-0" onClick={onOpenEntries} type="button">
                <Library aria-hidden="true" size={17} />
                进入条目整理
              </button>
            </div>
          </div>

          <div className="grid gap-3 p-4">
            {entries.length > 0 ? (
              boardSections.map((section) => (
                <section className="rounded-lg border border-line bg-note p-3" key={section.label}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{section.label}</h3>
                      <p className="mt-1 text-xs text-graphite">{section.hint}</p>
                    </div>
                    <span className={`status-badge ${section.badgeClass}`}>
                      {section.entries.length} 条
                    </span>
                  </div>

                  {section.entries.length > 0 ? (
                    <div className="grid gap-2">
                      {section.entries.map((entry) => {
                        const paper = findPaperForEntry(papers, entry);
                        const isSelected = entry.id === selectedEntry?.id;

                        return (
                          <button
                            className={`rounded-lg border bg-white p-4 text-left transition hover:border-separator hover:bg-ice ${
                              isSelected ? "border-separator bg-ice shadow-[inset_3px_0_0_#168d8f]" : "border-line"
                            }`}
                            key={entry.id}
                            onClick={() => onSelectEntry(entry)}
                            type="button"
                          >
                            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_160px_120px] xl:items-start">
                              <div>
                                <p className="ledger-label">{entry.knowledgeType}</p>
                                <h3 className="mt-1 text-sm font-semibold leading-6 text-ink">{entry.title}</h3>
                                <p className="mt-2 text-xs leading-5 text-navy">{getEntryRelationText(entry)}</p>
                                <p className="mt-2 text-xs leading-5 text-graphite">{paper?.title ?? "来源论文待补充"}</p>
                              </div>
                              <div className="quiet-card px-3 py-2 text-xs leading-5 text-graphite">
                                <p className="ledger-label">原文依据</p>
                                <p className="mt-1 font-medium text-ink">{entry.evidence}</p>
                              </div>
                              <div className="flex flex-wrap gap-2 xl:justify-end">
                                <span className={`status-badge ${getStatusClass(entry.reviewStatus)}`}>
                                  {entry.reviewStatus}
                                </span>
                                <span className={`status-badge ${getStatusClass(entry.libraryStatus)}`}>
                                  {entry.libraryStatus}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-md border border-dashed border-line bg-white px-4 py-5 text-center">
                      <p className="text-xs font-semibold text-steel">暂无条目</p>
                    </div>
                  )}
                </section>
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-line bg-note px-4 py-10 text-center">
                <Database aria-hidden="true" className="mx-auto text-steel" size={28} />
                <p className="mt-3 text-sm font-semibold text-ink">知识库尚未形成条目</p>
                <p className="mt-2 text-sm leading-6 text-graphite">
                  条目通过专家复核后，会先进入待入库队列，再沉淀到知识库。
                </p>
              </div>
            )}
          </div>
        </div>

        <aside className="grid gap-5 xl:content-start">
          {renderSelectedEntryPanel()}
        </aside>
      </section>
    );
  };

  const renderModuleView = () => (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_430px]">
      <div className="dashboard-section overflow-hidden">
        <div className="section-header">
          <p className="ledger-label">扩展视图</p>
          <h2 className="section-heading mt-1">后续展示模块</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-graphite">
            除图谱外，知识库还可以按条目列表、证据索引、设计约束和指标矩阵等形式展示。
          </p>
        </div>
        <div className="grid gap-3 p-4 xl:grid-cols-2">
          {buckets.map((bucket) => (
            <article className="quiet-card p-4" key={bucket.id}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-ink">{bucket.label}</h3>
                <span className={`status-badge ${getStatusClass(bucket.status)}`}>{bucket.status}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-graphite">{bucket.description}</p>
            </article>
          ))}
        </div>
      </div>

      <aside className="grid gap-5 xl:content-start">
        <section className="dashboard-section overflow-hidden">
          <div className="section-header">
            <p className="ledger-label">接口预留</p>
            <h2 className="section-heading mt-1">真实知识库接入点</h2>
          </div>
          <div className="grid gap-3 p-4">
            {[
              ["条目检索", "按材料、实验条件、性能结果和来源论文检索知识条目。"],
              ["证据索引", "把每条知识绑定原文片段、页码或段落，支持复核回看。"],
              ["结构生成", "根据已入库条目生成图谱、矩阵或规则清单等展示形式。"],
            ].map(([label, description]) => (
              <div className="quiet-card p-3" key={label}>
                <p className="text-sm font-semibold text-ink">{label}</p>
                <p className="mt-2 text-xs leading-5 text-graphite">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </section>
  );

  return (
    <main className="mx-auto grid max-w-[1680px] gap-5 px-8 py-6">
      <section className="dashboard-section overflow-hidden">
        <div className="section-header">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_520px] xl:items-start">
            <div>
              <p className="ledger-label">知识库展示</p>
              <h2 className="mt-1 text-xl font-semibold text-ink">{viewIntro[activeView].title}</h2>
              <p className="mt-2 max-w-4xl text-sm leading-6 text-graphite">
                {viewIntro[activeView].description}
              </p>
            </div>
            <div className="control-shell grid grid-cols-3 gap-1">
              {viewTabs.map((tab) => (
                <button
                  className={`segment-button flex-col gap-1 px-2 ${activeView === tab.id ? "segment-button-active" : ""}`}
                  key={tab.id}
                  onClick={() => handleChangeLibraryView(tab.id)}
                  type="button"
                >
                  <span>{tab.label}</span>
                  <span className="text-[10px] font-medium text-steel">
                    {tab.hint} · {tab.value}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-4 overflow-hidden rounded-lg border border-line bg-white">
            {summaryItems.map((item, index) => (
              <article
                className={`metric-cell ${index < summaryItems.length - 1 ? "border-r border-line" : ""}`}
                key={item.label}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="ledger-label">{item.label}</p>
                    <p className="mt-2 text-2xl font-semibold leading-none text-navy">{item.value}</p>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-ice text-navy">
                    <item.icon aria-hidden="true" size={16} />
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-graphite">{item.hint}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeView === "structure"
        ? renderStructureView()
        : activeView === "entries"
          ? renderEntryBoard()
          : renderModuleView()}
    </main>
  );
}
