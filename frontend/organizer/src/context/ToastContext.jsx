import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(null);

/** Messages shown at the top of the page ("Publication saved"...), they disappear after 5 s. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 300);
  }, []);

  const push = useCallback(
    (type, text) => {
      const id = nextId.current++;
      setToasts((list) => [...list, { id, type, text, leaving: false }]);
      setTimeout(() => dismiss(id), 5000);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (text) => push("success", text),
      error: (text) => push("error", text),
      warning: (text) => push("warning", text),
      info: (text) => push("info", text),
    }),
    [push]
  );

  return <ToastContext.Provider value={{ toasts, dismiss, toast: api }}>{children}</ToastContext.Provider>;
}

export function useToast() {
  return useContext(ToastContext).toast;
}

export function useToastList() {
  const { toasts, dismiss } = useContext(ToastContext);
  return { toasts, dismiss };
}
