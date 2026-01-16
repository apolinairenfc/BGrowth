export const showConfirm = (message, options = {}) => {
  return new Promise((resolve) => {
    window.dispatchEvent(
      new CustomEvent("confirm", {
        detail: {
          message,
          confirmLabel: options.confirmLabel,
          cancelLabel: options.cancelLabel,
          resolve,
        },
      })
    );
  });
};
