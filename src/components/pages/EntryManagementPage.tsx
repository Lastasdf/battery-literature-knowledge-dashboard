import { Database, Edit3, LayoutDashboard, Library, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { KnowledgeEntry, LibraryStatus, Paper, ReviewStatus, WorkStatus } from "../../data/types";
import { getKnowledgeMetrics, isPendingReview } from "../../utils/knowledgeMetrics";
import { findPaperForEntry, getStatusClass } from "../../utils/knowledgeState";

interface EntryManagementPageProps {
  entries: KnowledgeEntry[];
  papers: Paper[];
  selectedEntry?: KnowledgeEntry;
  onAddToLibrary: (entryId: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onOpenLibrary: () => void;
  onOpenPaper: () => void;
  onSaveEntry: (entryId: string, patch: Partial<KnowledgeEntry>) => void;
  onSelectEntry: (entry: KnowledgeEntry) => void;
}

type EntryFilter = "全部" | "待复核" | "需修订" | "待入库" | "已入库";
type PendingNavigation = "paper" | "library";

const allPapersValue = "all";
const filters: EntryFilter[] = ["全部", "待复核", "需修订", "待入库", "已入库"];
const reviewOptions: ReviewStatus[] = ["待专家复核", "待复核", "已通过", "需修订"];
const libraryOptions: LibraryStatus[] = ["未入库", "待入库", "已入库", "待建立"];
const extractionOptions: WorkStatus[] = ["示例占位", "待补充", "待复核", "待完善"];
const trackedFields: (keyof KnowledgeEntry)[] = [
  "title",
  "knowledgeType",
  "entityA",
  "relationLabel",
  "entityB",
  "evidence",
  "sourceLocation",
  "extractionStatus",
  "reviewStatus",
  "libraryStatus",
  "note",
];

function getEditableEntryPatch(draft: Partial<KnowledgeEntry>) {
  return trackedFields.reduce<Partial<KnowledgeEntry>>((patch, field) => {
    return { ...patch, [field]: draft[field] };
  }, {});
}

export default function EntryManagementPage({
  entries,
  papers,
  selectedEntry,
  onAddToLibrary,
  onDeleteEntry,
  onOpenLibrary,
  onOpenPaper,
  onSaveEntry,
  onSelectEntry,
}: EntryManagementPageProps) {
  const [activeFilter, setActiveFilter] = useState<EntryFilter>("全部");
  const [activePaperId, setActivePaperId] = useState(allPapersValue);
  const [draft, setDraft] = useState<Partial<KnowledgeEntry>>({});
  const [pendingDeleteEntry, setPendingDeleteEntry] = useState<KnowledgeEntry | undefined>();
  const [pendingNavigation, setPendingNavigation] = useState<PendingNavigation | undefined>();
  const [pendingSelectEntry, setPendingSelectEntry] = useState<KnowledgeEntry | undefined>();

  useEffect(() => {
    setDraft(selectedEntry ?? {});
  }, [selectedEntry]);

  const metrics = useMemo(() => getKnowledgeMetrics(entries), [entries]);
  const selectedPaper = findPaperForEntry(papers, selectedEntry);
  const canSave = Boolean(selectedEntry);
  const hasUnsavedChanges = Boolean(
    selectedEntry &&
      trackedFields.some((field) => String(draft[field] ?? "") !== String(selectedEntry[field] ?? ""))
  );
  const isApprovedForLibrary =
    draft.reviewStatus === "已通过" || selectedEntry?.reviewStatus === "已通过";
  const isInLibrary = draft.libraryStatus === "已入库" || selectedEntry?.libraryStatus === "已入库";

  const visibleEntries = useMemo(() => {
    const scopedEntries =
      activePaperId === allPapersValue
        ? entries
        : entries.filter((entry) => entry.paperId === activePaperId);

    if (activeFilter === "待复核") {
      return scopedEntries.filter(isPendingReview);
    }

    if (activeFilter === "需修订") {
      return scopedEntries.filter((entry) => entry.reviewStatus === "需修订");
    }

    if (activeFilter === "待入库") {
      return scopedEntries.filter(
        (entry) => entry.reviewStatus === "已通过" && entry.libraryStatus !== "已入库"
      );
    }

    if (activeFilter === "已入库") {
      return scopedEntries.filter((entry) => entry.libraryStatus === "已入库");
    }

    return scopedEntries;
  }, [activeFilter, activePaperId, entries]);

  const selectedEntryInCurrentView = Boolean(
    selectedEntry && visibleEntries.some((entry) => entry.id === selectedEntry.id)
  );

  const updateDraft = (field: keyof KnowledgeEntry, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const handleSave = () => {
    if (!selectedEntry) {
      return;
    }

    onSaveEntry(selectedEntry.id, getEditableEntryPatch(draft));
  };

  const requestSelectEntry = (entry: KnowledgeEntry) => {
    if (entry.id === selectedEntry?.id) {
      return;
    }

    if (hasUnsavedChanges) {
      setPendingSelectEntry(entry);
      return;
    }

    onSelectEntry(entry);
  };

  const confirmSelectEntry = (shouldSaveCurrent: boolean) => {
    if (!pendingSelectEntry) {
      return;
    }

    if (shouldSaveCurrent && selectedEntry) {
      onSaveEntry(selectedEntry.id, getEditableEntryPatch(draft));
    }

    onSelectEntry(pendingSelectEntry);
    setPendingSelectEntry(undefined);
  };

  const requestNavigation = (nextView: PendingNavigation) => {
    if (hasUnsavedChanges) {
      setPendingNavigation(nextView);
      return;
    }

    if (nextView === "paper") {
      onOpenPaper();
      return;
    }

    onOpenLibrary();
  };

  const confirmNavigation = (shouldSaveCurrent: boolean) => {
    if (!pendingNavigation) {
      return;
    }

    const nextView = pendingNavigation;

    if (shouldSaveCurrent && selectedEntry) {
      onSaveEntry(selectedEntry.id, getEditableEntryPatch(draft));
    }

    setPendingNavigation(undefined);

    if (nextView === "paper") {
      onOpenPaper();
      return;
    }

    onOpenLibrary();
  };

  const handleAddToLibrary = () => {
    if (!selectedEntry) {
      return;
    }

    if (hasUnsavedChanges) {
      onSaveEntry(selectedEntry.id, getEditableEntryPatch(draft));
    }

    onAddToLibrary(selectedEntry.id);
  };

  const confirmDelete = () => {
    if (!pendingDeleteEntry) {
      return;
    }

    onDeleteEntry(pendingDeleteEntry.id);
    setPendingDeleteEntry(undefined);
  };

  return (
    <main className="mx-auto grid max-w-[1680px] gap-5 px-8 py-6 xl:grid-cols-[minmax(0,1fr)_440px]">
      <section className="dashboard-section overflow-hidden">
        <div className="section-header">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start">
            <div>
              <p className="ledger-label">提取结果整理</p>
              <h2 className="mt-1 text-lg font-semibold text-ink">全部候选知识条目</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-graphite">
                汇总各论文中的候选条目，支持手动修订、删除、状态调整和知识库入库。保存后会同步回单篇论文工作区。
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-cyan-200 bg-ice px-3 py-2 text-2xl font-semibold leading-none text-navy">
                {metrics.totalEntries}
              </span>
              <button className="button-secondary" onClick={() => requestNavigation("library")} type="button">
                <Database aria-hidden="true" size={17} />
                知识库展示
              </button>
            </div>
          </div>

          <div className="mt-4 grid max-w-3xl grid-cols-4 overflow-hidden rounded-lg border border-line bg-white">
            <div className="metric-cell border-r border-line">
              <p className="ledger-label">待复核</p>
              <p className="metric-value">{metrics.pendingReview}</p>
            </div>
            <div className="metric-cell border-r border-line">
              <p className="ledger-label">需修订</p>
              <p className="mt-1 text-lg font-semibold text-amber-700">{metrics.needsRevision}</p>
            </div>
            <div className="metric-cell border-r border-line">
              <p className="ledger-label">待入库</p>
              <p className="mt-1 text-lg font-semibold text-separator">{metrics.readyForLibrary}</p>
            </div>
            <div className="metric-cell">
              <p className="ledger-label">已入库</p>
              <p className="mt-1 text-lg font-semibold text-emerald-700">{metrics.storedInLibrary}</p>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="control-shell flex flex-wrap gap-1">
              {filters.map((filter) => (
                <button
                  className={`segment-button min-w-[72px] ${activeFilter === filter ? "segment-button-active" : ""}`}
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  type="button"
                >
                  {filter}
                </button>
              ))}
            </div>

            <label className="grid w-[300px] shrink-0 gap-1.5 text-xs font-semibold text-ink">
              来源论文
              <select
                className="field-control"
                onChange={(event) => setActivePaperId(event.target.value)}
                value={activePaperId}
              >
                <option value={allPapersValue}>全部论文</option>
                {papers.map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {paper.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-note">
                <th className="px-5 py-3 text-xs font-semibold text-steel">知识条目</th>
                <th className="px-5 py-3 text-xs font-semibold text-steel">来源文献</th>
                <th className="px-5 py-3 text-xs font-semibold text-steel">知识表述</th>
                <th className="px-5 py-3 text-xs font-semibold text-steel">复核状态</th>
                <th className="px-5 py-3 text-xs font-semibold text-steel">入库状态</th>
              </tr>
            </thead>
            <tbody>
              {visibleEntries.map((entry) => {
                const paper = findPaperForEntry(papers, entry);
                const isSelected = entry.id === selectedEntry?.id;

                return (
                  <tr
                    className={`cursor-pointer border-b border-line transition hover:bg-ledger ${
                      isSelected ? "bg-ice shadow-[inset_3px_0_0_#168d8f]" : "bg-white"
                    }`}
                    key={entry.id}
                    onClick={() => requestSelectEntry(entry)}
                  >
                    <td className="border-t border-line px-5 py-4 align-top">
                      <p className="font-semibold leading-5 text-ink">{entry.title}</p>
                      <p className="mt-1 text-xs text-graphite">{entry.knowledgeType}</p>
                    </td>
                    <td className="border-t border-line px-5 py-4 align-top">
                      <p className="max-w-[240px] text-xs leading-5 text-graphite">{paper?.title ?? "待补充"}</p>
                    </td>
                    <td className="border-t border-line px-5 py-4 align-top">
                      <p className="text-xs leading-5 text-ink">
                        {entry.entityA} <span className="font-semibold text-separator">{entry.relationLabel}</span>{" "}
                        {entry.entityB}
                      </p>
                    </td>
                    <td className="border-t border-line px-5 py-4 align-top">
                      <span className={`status-badge ${getStatusClass(entry.reviewStatus)}`}>
                        {entry.reviewStatus}
                      </span>
                    </td>
                    <td className="border-t border-line px-5 py-4 align-top">
                      <span className={`status-badge ${getStatusClass(entry.libraryStatus)}`}>
                        {entry.libraryStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {visibleEntries.length === 0 ? (
            <div className="border-t border-line px-5 py-10 text-center">
              <p className="text-sm font-semibold text-ink">暂无符合条件的条目</p>
              <p className="mt-2 text-sm text-graphite">可切换状态或来源论文查看其他候选知识条目。</p>
            </div>
          ) : null}
        </div>
      </section>

      <aside className="grid min-w-0 gap-5 xl:sticky xl:top-[190px] xl:self-start">
        <section className="dashboard-section overflow-hidden">
          <div className="section-header">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="ledger-label">手动整理</p>
                <h2 className="section-heading mt-1">条目编辑</h2>
              </div>
              <span
                className={`status-badge ${
                  hasUnsavedChanges
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {hasUnsavedChanges ? "有未保存修改" : "已同步"}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-graphite">
              可调整条目名称、知识表述、原文依据与处理状态，修改会同步到单篇论文工作区。
            </p>
            {selectedEntry && !selectedEntryInCurrentView ? (
              <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                当前编辑条目不在左侧筛选结果中；可切回“全部”或继续保存当前修改。
              </p>
            ) : null}
          </div>

          {selectedEntry ? (
            <div className="space-y-4 p-4">
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-line bg-note p-2">
                <button
                  className={`button-primary px-2 text-xs ${
                    canSave && hasUnsavedChanges ? "" : "cursor-not-allowed opacity-50"
                  }`}
                  disabled={!canSave || !hasUnsavedChanges}
                  onClick={handleSave}
                  type="button"
                >
                  <Save aria-hidden="true" size={16} />
                  保存修改
                </button>
                <button
                  className={`button-secondary px-2 text-xs ${isInLibrary ? "cursor-not-allowed opacity-50" : ""}`}
                  disabled={isInLibrary}
                  onClick={handleAddToLibrary}
                  type="button"
                >
                  <Library aria-hidden="true" size={16} />
                  {isInLibrary ? "已入库" : isApprovedForLibrary ? "加入知识库" : "通过并入库"}
                </button>
                <button className="button-secondary px-2 text-xs" onClick={() => requestNavigation("paper")} type="button">
                  <LayoutDashboard aria-hidden="true" size={16} />
                  回到单篇
                </button>
                <button
                  className="button-danger px-2 text-xs"
                  onClick={() => setPendingDeleteEntry(selectedEntry)}
                  type="button"
                >
                  <Trash2 aria-hidden="true" size={16} />
                  删除条目
                </button>
              </div>

              <label className="grid gap-1.5 text-xs font-semibold text-ink">
                条目名称
                <input
                  className="field-control"
                  onChange={(event) => updateDraft("title", event.target.value)}
                  value={draft.title ?? ""}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  知识类型
                  <input
                    className="field-control"
                    onChange={(event) => updateDraft("knowledgeType", event.target.value)}
                    value={draft.knowledgeType ?? ""}
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  来源方向
                  <input
                    className="readonly-field"
                    readOnly
                    value={selectedPaper?.direction ?? "待补充"}
                  />
                </label>
              </div>

              <div className="grid gap-3 rounded-lg border border-line bg-note p-3">
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  研究对象
                  <input
                    className="field-control"
                    onChange={(event) => updateDraft("entityA", event.target.value)}
                    value={draft.entityA ?? ""}
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  知识表述
                  <input
                    className="field-control"
                    onChange={(event) => updateDraft("relationLabel", event.target.value)}
                    value={draft.relationLabel ?? ""}
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  关联结果
                  <input
                    className="field-control"
                    onChange={(event) => updateDraft("entityB", event.target.value)}
                    value={draft.entityB ?? ""}
                  />
                </label>
              </div>

              <label className="grid gap-1.5 text-xs font-semibold text-ink">
                原文依据
                <textarea
                  className="field-control min-h-20 leading-6"
                  onChange={(event) => updateDraft("evidence", event.target.value)}
                  value={draft.evidence ?? ""}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  页码 / 段落
                  <input
                    className="field-control"
                    onChange={(event) => updateDraft("sourceLocation", event.target.value)}
                    value={draft.sourceLocation ?? ""}
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  提取状态
                  <select
                    className="field-control"
                    onChange={(event) => updateDraft("extractionStatus", event.target.value)}
                    value={draft.extractionStatus ?? "示例占位"}
                  >
                    {extractionOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  复核状态
                  <select
                    className="field-control"
                    onChange={(event) => updateDraft("reviewStatus", event.target.value)}
                    value={draft.reviewStatus ?? "待专家复核"}
                  >
                    {reviewOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink">
                  入库状态
                  <select
                    className="field-control"
                    onChange={(event) => updateDraft("libraryStatus", event.target.value)}
                    value={draft.libraryStatus ?? "未入库"}
                  >
                    {libraryOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="grid gap-1.5 text-xs font-semibold text-ink">
                备注
                <textarea
                  className="field-control min-h-20 leading-6"
                  onChange={(event) => updateDraft("note", event.target.value)}
                  value={draft.note ?? ""}
                />
              </label>
            </div>
          ) : (
            <div className="p-8 text-center">
              <Edit3 aria-hidden="true" className="mx-auto text-steel" size={24} />
              <p className="mt-3 text-sm font-semibold text-ink">暂无选中条目</p>
              <p className="mt-2 text-sm leading-6 text-graphite">请在左侧列表中选择一个候选知识条目进行整理。</p>
            </div>
          )}
        </section>
      </aside>

      {pendingDeleteEntry ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-5"
          role="dialog"
        >
          <div className="w-full max-w-md rounded-[7px] border border-line bg-white shadow-xl">
            <div className="border-b border-line bg-ledger px-5 py-4">
              <p className="ledger-label">删除确认</p>
              <h2 className="mt-1 text-base font-semibold text-ink">确认删除该知识条目</h2>
            </div>
            <div className="px-5 py-4 text-sm leading-6 text-graphite">
              <p>
                将从当前演示页面移除
                <span className="font-semibold text-ink"> {pendingDeleteEntry.title} </span>
                。该操作不会影响真实数据源。
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-line px-5 py-4">
              <button
                className="button-secondary"
                onClick={() => setPendingDeleteEntry(undefined)}
                type="button"
              >
                取消
              </button>
              <button className="button-primary bg-rose-700 hover:bg-rose-800" onClick={confirmDelete} type="button">
                删除条目
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {pendingSelectEntry || pendingNavigation ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-5"
          role="dialog"
        >
          <div className="w-full max-w-lg rounded-[7px] border border-line bg-white shadow-xl">
            <div className="border-b border-line bg-ledger px-5 py-4">
              <p className="ledger-label">{pendingSelectEntry ? "切换条目" : "离开编辑"}</p>
              <h2 className="mt-1 text-base font-semibold text-ink">当前修改尚未保存</h2>
            </div>
            <div className="px-5 py-4 text-sm leading-6 text-graphite">
              <p>
                {pendingSelectEntry ? (
                  <>
                    即将切换到
                    <span className="font-semibold text-ink"> {pendingSelectEntry.title} </span>
                    。请先处理当前条目的修改。
                  </>
                ) : (
                  "离开当前页面前，请先处理当前条目的修改。"
                )}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-line px-5 py-4">
              <button
                className="button-secondary"
                onClick={() => {
                  setPendingSelectEntry(undefined);
                  setPendingNavigation(undefined);
                }}
                type="button"
              >
                继续编辑
              </button>
              <button
                className="button-secondary"
                onClick={() =>
                  pendingSelectEntry ? confirmSelectEntry(false) : confirmNavigation(false)
                }
                type="button"
              >
                放弃修改
              </button>
              <button
                className="button-primary"
                onClick={() =>
                  pendingSelectEntry ? confirmSelectEntry(true) : confirmNavigation(true)
                }
                type="button"
              >
                保存并继续
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
