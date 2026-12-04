import { useToastList } from "../../context/ToastContext";

export default function Toasts() {
  const { toasts, dismiss } = useToastList();
  if (!toasts.length) return null;
  return (
    <div className="toasts" role="status">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type} ${t.leaving ? "is-leaving" : ""}`}>
          {t.text}
          <button type="button" className="toast__close" aria-label="Close" onClick={() => dismiss(t.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
