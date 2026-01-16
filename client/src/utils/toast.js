export const showToast = (message, type = "info", duration = 3200) => {
  window.dispatchEvent(
    new CustomEvent("toast", {
      detail: { message, type, duration },
    })
  );
};
