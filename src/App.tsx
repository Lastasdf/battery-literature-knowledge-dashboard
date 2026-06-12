import { useEffect, useMemo, useState } from "react";
import DashboardSummary from "./components/dashboard/DashboardSummary";
import KnowledgeWorkspace from "./components/dashboard/KnowledgeWorkspace";
import Toast, { type ToastMessage } from "./components/feedback/Toast";
import Sidebar from "./components/layout/Sidebar";
import TopBar from "./components/layout/TopBar";
import PaperImportModal from "./components/modals/PaperImportModal";
import EntryManagementPage from "./components/pages/EntryManagementPage";
import LibraryPage from "./components/pages/LibraryPage";
import EvidencePanel from "./components/panels/EvidencePanel";
import ReviewDrawer from "./components/panels/ReviewDrawer";
import type { KnowledgeEntry, Paper } from "./data/types";
import { activeKnowledgeSource } from "./services/knowledgeRepository";
import { getKnowledgeMetrics } from "./utils/knowledgeMetrics";
import { normalizeEntryPatch, syncPapersWithEntries } from "./utils/knowledgeState";
import { createPapersFromPdfFiles } from "./utils/paperImport";

type WorkbenchView = "paper" | "entries" | "library";

const initialDataset = activeKnowledgeSource.loadDataset();

function getInitialView(): WorkbenchView {
  if (typeof window === "undefined") {
    return "paper";
  }

  const view = new URLSearchParams(window.location.search).get("view");

  if (view === "entries" || view === "library") {
    return view;
  }

  return "paper";
}

export default function App() {
  const [activeView, setActiveView] = useState<WorkbenchView>(getInitialView);
  const [isAddPaperModalOpen, setIsAddPaperModalOpen] = useState(false);
  const [pendingDeletePaper, setPendingDeletePaper] = useState<Paper | undefined>();
  const [toast, setToast] = useState<ToastMessage | undefined>();
  const [papers, setPapers] = useState<Paper[]>(initialDataset.papers);
  const [selectedPaper, setSelectedPaper] = useState<Paper>(papers[0]);
  const [knowledgeEntries, setKnowledgeEntries] = useState<KnowledgeEntry[]>(
    initialDataset.knowledgeEntries
  );
  const [selectedEntryId, setSelectedEntryId] = useState<string | undefined>(
    initialDataset.knowledgeEntries[0]?.id
  );

  const selectedPaperEntries = useMemo(
    () => knowledgeEntries.filter((entry) => entry.paperId === selectedPaper.id),
    [knowledgeEntries, selectedPaper.id]
  );

  const knowledgeMetrics = useMemo(
    () => getKnowledgeMetrics(knowledgeEntries),
    [knowledgeEntries]
  );

  const selectedEntry = useMemo(
    () => knowledgeEntries.find((entry) => entry.id === selectedEntryId) ?? knowledgeEntries[0],
    [knowledgeEntries, selectedEntryId]
  );

  useEffect(() => {
    if (activeView !== "paper") {
      return;
    }

    const currentEntryBelongsToPaper = selectedPaperEntries.some((entry) => entry.id === selectedEntryId);

    if (!currentEntryBelongsToPaper && selectedPaperEntries[0]) {
      setSelectedEntryId(selectedPaperEntries[0].id);
    }

    if (!selectedPaperEntries.length) {
      setSelectedEntryId(undefined);
    }
  }, [activeView, selectedEntryId, selectedPaperEntries]);

  const activeEntry =
    knowledgeEntries.find((entry) => entry.id === selectedEntryId) ??
    selectedPaperEntries[0];

  const selectedEntryPaper =
    papers.find((paper) => paper.id === activeEntry?.paperId) ?? selectedPaper;

  const showToast = (message: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: Date.now(), message, tone });
  };

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => setToast(undefined), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateEntry = (entryId: string, patch: Partial<KnowledgeEntry>) => {
    const nextEntries = knowledgeEntries.map((entry) => {
      if (entry.id !== entryId) {
        return entry;
      }

      return { ...entry, ...normalizeEntryPatch(entry, patch) };
    });

    setKnowledgeEntries(nextEntries);
    setPapers((currentPapers) => syncPapersWithEntries(currentPapers, nextEntries));
    setSelectedEntryId((currentEntryId) =>
      currentEntryId === entryId ? entryId : currentEntryId
    );
  };

  const saveEntry = (entryId: string, patch: Partial<KnowledgeEntry>) => {
    updateEntry(entryId, patch);
    showToast("条目修改已保存");
  };

  const addEntryToLibrary = (entryId: string) => {
    updateEntry(entryId, {
      reviewStatus: "已通过",
      libraryStatus: "已入库",
    });
    showToast("条目已通过复核并加入知识库");
  };

  const handleSelectPaper = (paper: Paper) => {
    setSelectedPaper(paper);
    const firstEntryForPaper = knowledgeEntries.find((entry) => entry.paperId === paper.id);
    if (firstEntryForPaper) {
      setSelectedEntryId(firstEntryForPaper.id);
    } else {
      setSelectedEntryId(undefined);
    }
  };

  const handleImportPapers = (files: File[]) => {
    if (!files.length) {
      return;
    }

    const importedAt = Date.now();
    const importedPapers = createPapersFromPdfFiles(files).map((paper, index) => ({
      ...paper,
      id: `${paper.id}-${importedAt}-${index}`,
    }));

    setPapers((currentPapers) => [...currentPapers, ...importedPapers]);
    setSelectedPaper(importedPapers[0]);
    setSelectedEntryId(undefined);
    handleChangeView("paper");
    showToast(`${importedPapers.length} 篇 PDF 已加入论文队列`);
  };

  const confirmDeletePaper = () => {
    if (!pendingDeletePaper) {
      return;
    }

    if (papers.length <= 1) {
      setPendingDeletePaper(undefined);
      showToast("至少需要保留一篇论文", "info");
      return;
    }

    const deletedPaperIndex = papers.findIndex((paper) => paper.id === pendingDeletePaper.id);
    const remainingPapers = papers.filter((paper) => paper.id !== pendingDeletePaper.id);
    const remainingEntries = knowledgeEntries.filter((entry) => entry.paperId !== pendingDeletePaper.id);
    const nextPaper = remainingPapers[Math.min(deletedPaperIndex, remainingPapers.length - 1)] ?? remainingPapers[0];
    const nextEntry = remainingEntries.find((entry) => entry.paperId === nextPaper.id);

    setPapers(syncPapersWithEntries(remainingPapers, remainingEntries));
    setKnowledgeEntries(remainingEntries);
    setSelectedPaper(nextPaper);
    setSelectedEntryId(nextEntry?.id);
    setPendingDeletePaper(undefined);
    showToast("论文及其候选条目已从当前演示队列移除", "info");
  };

  const handleSelectEntry = (entry: KnowledgeEntry) => {
    setSelectedEntryId(entry.id);
    const entryPaper = papers.find((paper) => paper.id === entry.paperId);
    if (entryPaper) {
      setSelectedPaper(entryPaper);
    }
  };

  const handleDeleteEntry = (entryId: string) => {
    const remainingEntries = knowledgeEntries.filter((entry) => entry.id !== entryId);
    const nextEntry =
      remainingEntries.find((entry) => entry.paperId === selectedPaper.id) ??
      remainingEntries[0];

    setKnowledgeEntries(remainingEntries);
    setPapers((currentPapers) => syncPapersWithEntries(currentPapers, remainingEntries));
    setSelectedEntryId(nextEntry?.id);
    showToast("条目已从当前演示数据中移除", "info");

    if (nextEntry) {
      const nextPaper = papers.find((paper) => paper.id === nextEntry.paperId);
      if (nextPaper) {
        setSelectedPaper(nextPaper);
      }
    }
  };

  const handleChangeView = (view: WorkbenchView) => {
    setActiveView(view);

    const url = new URL(window.location.href);
    if (view === "entries" || view === "library") {
      url.searchParams.set("view", view);
    } else {
      url.searchParams.delete("view");
    }

    window.history.replaceState(null, "", url);
  };

  return (
    <div className="workbench-shell min-h-screen text-ink">
      <TopBar
        activeView={activeView}
        metrics={knowledgeMetrics}
        onAddPaper={() => setIsAddPaperModalOpen(true)}
        onChangeView={handleChangeView}
        papers={papers}
      />

      {activeView === "paper" ? (
        <main className="mx-auto grid max-w-[1680px] gap-5 px-6 py-5 xl:grid-cols-[320px_minmax(0,1fr)_390px]">
          <Sidebar
            canDeletePaper={papers.length > 1}
            entryCountByPaperId={knowledgeMetrics.entryCountByPaperId}
            onRequestDeletePaper={setPendingDeletePaper}
            onSelectPaper={handleSelectPaper}
            papers={papers}
            selectedPaper={selectedPaper}
            targetSchema={initialDataset.targetSchema}
          />

          <section className="grid min-w-0 gap-5 xl:content-start">
            <DashboardSummary
              metrics={knowledgeMetrics}
              onOpenEntries={() => handleChangeView("entries")}
              onOpenLibrary={() => handleChangeView("library")}
              papers={papers}
            />
            <KnowledgeWorkspace
              entries={selectedPaperEntries}
              onOpenEntries={() => handleChangeView("entries")}
              onSelectEntry={handleSelectEntry}
              selectedEntry={activeEntry}
              selectedPaper={selectedPaper}
            />
          </section>

          <aside className="grid min-w-0 gap-5 xl:sticky xl:top-24 xl:self-start">
            {activeEntry ? (
              <>
                <ReviewDrawer
                  entry={activeEntry}
                  checklist={initialDataset.reviewChecklist}
                  onAddToLibrary={addEntryToLibrary}
                  onApprove={(entryId) => {
                    updateEntry(entryId, {
                      reviewStatus: "已通过",
                      libraryStatus: "待入库",
                    });
                    showToast("已标记为通过，等待入库");
                  }}
                  onOpenEntries={() => handleChangeView("entries")}
                  onOpenLibrary={() => handleChangeView("library")}
                  onRevise={(entryId) => {
                    updateEntry(entryId, {
                      reviewStatus: "需修订",
                      libraryStatus: "未入库",
                    });
                    showToast("已标记为需修订");
                  }}
                  paper={selectedEntryPaper}
                />
                <EvidencePanel selectedEntry={activeEntry} selectedPaper={selectedEntryPaper} />
              </>
            ) : (
              <section className="dashboard-section p-8 text-center">
                <p className="text-sm font-semibold text-ink">当前论文暂无候选条目</p>
                <p className="mt-2 text-sm leading-6 text-graphite">
                  可切换到“条目整理”查看其他论文的提取结果。
                </p>
              </section>
            )}
          </aside>
        </main>
      ) : activeView === "entries" ? (
        <EntryManagementPage
          entries={knowledgeEntries}
          onAddToLibrary={addEntryToLibrary}
          onDeleteEntry={handleDeleteEntry}
          onOpenLibrary={() => handleChangeView("library")}
          onOpenPaper={() => handleChangeView("paper")}
          onSaveEntry={saveEntry}
          onSelectEntry={handleSelectEntry}
          papers={papers}
          selectedEntry={selectedEntry}
        />
      ) : (
        <LibraryPage
          buckets={initialDataset.knowledgeBaseBuckets}
          entries={knowledgeEntries}
          graphEdges={initialDataset.knowledgeGraphEdges}
          graphNodes={initialDataset.knowledgeGraphNodes}
          onOpenEntries={() => handleChangeView("entries")}
          onOpenPaper={(entry) => {
            handleSelectEntry(entry);
            handleChangeView("paper");
          }}
          onSelectEntry={handleSelectEntry}
          papers={papers}
          selectedEntry={selectedEntry}
        />
      )}

      <PaperImportModal
        isOpen={isAddPaperModalOpen}
        onClose={() => setIsAddPaperModalOpen(false)}
        onImport={handleImportPapers}
      />
      {pendingDeletePaper ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-5"
          role="dialog"
        >
          <div className="w-full max-w-lg rounded-[8px] border border-line bg-white shadow-xl">
            <div className="border-b border-line bg-ledger px-5 py-4">
              <p className="ledger-label">删除论文</p>
              <h2 className="mt-1 text-base font-semibold text-ink">确认删除当前论文</h2>
            </div>
            <div className="space-y-3 px-5 py-4 text-sm leading-6 text-graphite">
              <p>
                将从当前演示队列中移除
                <span className="font-semibold text-ink"> {pendingDeletePaper.title} </span>
                ，并同步移除该论文下的候选知识条目。
              </p>
              <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                当前操作仅影响前端演示数据，不会删除本地 PDF 文件。
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-line px-5 py-4">
              <button
                className="button-secondary"
                onClick={() => setPendingDeletePaper(undefined)}
                type="button"
              >
                取消
              </button>
              <button className="button-primary bg-rose-700 hover:bg-rose-800" onClick={confirmDeletePaper} type="button">
                删除论文
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <Toast onClose={() => setToast(undefined)} toast={toast} />
    </div>
  );
}

