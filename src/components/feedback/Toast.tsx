import { CheckCircle2, Info, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  message: string;
  tone?: "success" | "info";
}

interface ToastProps {
  toast?: ToastMessage;
  onClose: () => void;
}

export default function Toast({ toast, onClose }: ToastProps) {
  if (!toast) {
    return null;
  }

  const Icon = toast.tone === "success" ? CheckCircle2 : Info;

  return (
    <div className="fixed bottom-5 right-6 z-50 w-[360px] rounded-lg border border-line bg-white shadow-xl">
      <div className="flex items-start gap-3 px-4 py-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-cyan-200 bg-ice text-navy">
          <Icon aria-hidden="true" size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="ledger-label">操作反馈</p>
          <p className="mt-1 text-sm font-semibold leading-5 text-ink">{toast.message}</p>
        </div>
        <button
          aria-label="关闭提示"
          className="rounded-[4px] p-1 text-steel transition hover:bg-note hover:text-ink"
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" size={16} />
        </button>
      </div>
    </div>
  );
}
