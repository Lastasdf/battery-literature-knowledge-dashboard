import { AlertTriangle, FileText, Upload, X } from "lucide-react";
import { type ChangeEvent, type DragEvent, useMemo, useRef, useState } from "react";

interface PaperImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (files: File[]) => void;
}

function isPdfFile(file: File) {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function mergeFiles(currentFiles: File[], nextFiles: File[]) {
  const fileMap = new Map<string, File>();

  [...currentFiles, ...nextFiles].forEach((file) => {
    fileMap.set(`${file.name}-${file.size}-${file.lastModified}`, file);
  });

  return Array.from(fileMap.values());
}

export default function PaperImportModal({ isOpen, onClose, onImport }: PaperImportModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [rejectedNames, setRejectedNames] = useState<string[]>([]);
  const totalSize = useMemo(
    () => selectedFiles.reduce((sum, file) => sum + file.size, 0),
    [selectedFiles]
  );

  if (!isOpen) {
    return null;
  }

  const addFiles = (files: File[]) => {
    const pdfFiles = files.filter(isPdfFile);
    const invalidFiles = files.filter((file) => !isPdfFile(file)).map((file) => file.name);

    setSelectedFiles((currentFiles) => mergeFiles(currentFiles, pdfFiles));
    setRejectedNames(invalidFiles);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    addFiles(Array.from(event.dataTransfer.files));
  };

  const handleImport = () => {
    if (!selectedFiles.length) {
      return;
    }

    onImport(selectedFiles);
    setSelectedFiles([]);
    setRejectedNames([]);
    onClose();
  };

  const handleClose = () => {
    setSelectedFiles([]);
    setRejectedNames([]);
    onClose();
  };

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-5"
      role="dialog"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-[8px] border border-line bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-line bg-ledger px-5 py-4">
          <div>
            <p className="ledger-label">文献导入</p>
            <h2 className="mt-1 text-base font-semibold text-ink">添加 PDF 论文</h2>
            <p className="mt-2 text-sm leading-6 text-graphite">
              可选择单个 PDF，也可一次选择多个 PDF。当前仅加入演示队列，真实解析接口后续接入。
            </p>
          </div>
          <button
            aria-label="关闭导入窗口"
            className="rounded-[4px] p-1 text-steel transition hover:bg-white hover:text-ink"
            onClick={handleClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="grid gap-4 p-5">
          <div
            className="grid min-h-40 place-items-center rounded-lg border border-dashed border-cyan-300 bg-ice/55 px-5 py-8 text-center"
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
          >
            <div>
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-cyan-200 bg-white text-navy">
                <Upload aria-hidden="true" size={21} />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">选择或拖入 PDF 文件</p>
              <p className="mt-2 text-sm leading-6 text-graphite">
                支持 1 个或多个 PDF，导入后会进入论文处理队列。
              </p>
              <button className="button-primary mt-4" onClick={() => inputRef.current?.click()} type="button">
                <Upload aria-hidden="true" size={17} />
                选择 PDF
              </button>
              <input
                accept="application/pdf,.pdf"
                className="hidden"
                multiple
                onChange={handleFileChange}
                ref={inputRef}
                type="file"
              />
            </div>
          </div>

          {rejectedNames.length > 0 ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <div className="flex items-start gap-2">
                <AlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
                <p>
                  已忽略非 PDF 文件：
                  <span className="font-semibold"> {rejectedNames.join("、")} </span>
                </p>
              </div>
            </div>
          ) : null}

          <div className="rounded-lg border border-line bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-note px-4 py-3">
              <div>
                <p className="ledger-label">待加入队列</p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {selectedFiles.length > 0
                    ? `${selectedFiles.length} 个 PDF，合计 ${formatFileSize(totalSize)}`
                    : "尚未选择 PDF"}
                </p>
              </div>
              {selectedFiles.length > 0 ? (
                <button
                  className="rounded-[5px] border border-line bg-white px-3 py-1.5 text-xs font-semibold text-graphite transition hover:bg-ledger"
                  onClick={() => setSelectedFiles([])}
                  type="button"
                >
                  清空
                </button>
              ) : null}
            </div>

            <div className="max-h-56 overflow-y-auto p-3">
              {selectedFiles.length > 0 ? (
                <div className="grid gap-2">
                  {selectedFiles.map((file) => (
                    <div
                      className="grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-line bg-note px-3 py-2"
                      key={`${file.name}-${file.size}-${file.lastModified}`}
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-white text-navy">
                        <FileText aria-hidden="true" size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
                        <p className="mt-0.5 text-xs text-graphite">{formatFileSize(file.size)}</p>
                      </div>
                      <button
                        aria-label={`移除 ${file.name}`}
                        className="rounded-[4px] p-1 text-steel transition hover:bg-white hover:text-ink"
                        onClick={() =>
                          setSelectedFiles((currentFiles) =>
                            currentFiles.filter((currentFile) => currentFile !== file)
                          )
                        }
                        type="button"
                      >
                        <X aria-hidden="true" size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-line bg-note px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-ink">暂无待导入文件</p>
                  <p className="mt-2 text-sm leading-6 text-graphite">选择单个 PDF 或多选 PDF 后，会在这里确认列表。</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2 border-t border-line bg-[#fbfdff] px-5 py-4">
          <p className="text-xs leading-5 text-graphite">文件只用于当前前端演示，不会上传到后端。</p>
          <button className="button-secondary" onClick={handleClose} type="button">
            取消
          </button>
          <button
            className={`button-primary ${selectedFiles.length ? "" : "cursor-not-allowed opacity-50"}`}
            disabled={!selectedFiles.length}
            onClick={handleImport}
            type="button"
          >
            添加 {selectedFiles.length || ""} 篇论文
          </button>
        </div>
      </div>
    </div>
  );
}
