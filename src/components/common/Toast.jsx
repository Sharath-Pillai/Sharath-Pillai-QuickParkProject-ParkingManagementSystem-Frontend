import  { useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastItem = ({ id, message, type, duration, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(id);
    }, duration);
    return () => clearTimeout(timer);
  }, [id, duration, onRemove]);

  const typeConfig = {
    success: {
      bg: "bg-emerald-950/80 border-emerald-500/30 text-emerald-200",
      icon: <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
    },
    error: {
      bg: "bg-rose-950/80 border-rose-500/30 text-rose-200",
      icon: <XCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    },
    warning: {
      bg: "bg-amber-950/80 border-amber-500/30 text-amber-200",
      icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
    },
    info: {
      bg: "bg-sky-950/80 border-sky-500/30 text-sky-200",
      icon: <Info className="w-5 h-5 text-sky-400 shrink-0" />,
    },
  };

  const { bg, icon } = typeConfig[type] || typeConfig.info;

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in max-w-sm ${bg}`}
      style={{
        animation: "toast-slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      }}
    >
      {icon}
      <div className="flex-1 text-sm font-medium leading-5">{message}</div>
      <button
        onClick={() => onRemove(id)}
        className="text-gray-400 hover:text-white transition-colors cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full p-4">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem {...toast} onRemove={removeToast} />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
