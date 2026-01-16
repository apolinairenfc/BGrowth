import React, { useEffect, useState } from "react";

const toastStyles = {
  success: "bg-white/90 border border-emerald-200 text-emerald-700",
  error: "bg-white/90 border border-red-200 text-red-700",
  info: "bg-white/90 border border-slate-200 text-slate-700",
};

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToast = (event) => {
      const detail = event.detail || {};
      const message = detail.message || "";
      if (!message) return;
      const type = detail.type || "info";
      const duration = Number.isFinite(detail.duration) ? detail.duration : 3200;
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, duration);
    };

    window.addEventListener("toast", handleToast);
    return () => window.removeEventListener("toast", handleToast);
  }, []);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="fixed z-[100] bottom-6 left-1/2 -translate-x-1/2 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold backdrop-blur ${toastStyles[toast.type] || toastStyles.info}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
