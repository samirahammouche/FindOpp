/** One labelled field with its error: <Field label="Title" error={errors.title}><input .../></Field> */
export default function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {hint && <small className="muted">{hint}</small>}
      {error && <small className="field__error">{error}</small>}
    </div>
  );
}
