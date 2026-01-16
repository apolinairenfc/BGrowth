import React, { useEffect, useState } from "react";

export default function ConfirmHost() {
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    const handleConfirm = (event) => {
      const detail = event.detail || {};
      if (!detail?.message || typeof detail.resolve !== "function") {
        return;
      }
      setDialog({
        message: detail.message,
        resolve: detail.resolve,
        confirmLabel: detail.confirmLabel || "Confirmer",
        cancelLabel: detail.cancelLabel || "Annuler",
      });
    };

    window.addEventListener("confirm", handleConfirm);
    return () => window.removeEventListener("confirm", handleConfirm);
  }, []);

  if (!dialog) return null;

  const handleClose = (value) => {
    dialog.resolve(value);
    setDialog(null);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="w-full sm:max-w-sm bg-white rounded-3xl shadow-2xl mx-4 mb-6 sm:mb-0 p-5 animate-confirm-slide-up">
        <p className="text-center text-base text-gray-800 font-semibold">
          {dialog.message}
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleClose(true)}
            className="w-full rounded-2xl bg-gray-900 text-white py-2 text-sm font-semibold"
          >
            {dialog.confirmLabel}
          </button>
          <button
            type="button"
            onClick={() => handleClose(false)}
            className="w-full rounded-2xl border border-gray-200 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            {dialog.cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
