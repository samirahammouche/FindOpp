import { useRef } from "react";

/** Full description with a small toolbar (simple markdown-like marks inside the text). */
export default function DescriptionEditor({ id, value, onChange }) {
  const area = useRef(null);

  const apply = (kind, mark) => {
    const el = area.current;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = value.slice(start, end);
    let insert = selected;
    if (kind === "wrap") insert = `${mark}${selected || "text"}${mark}`;
    if (kind === "prefix") insert = `\n${mark}${selected}`;
    if (kind === "link") {
      const url = window.prompt("Link address (https://…)");
      if (!url) return;
      insert = `[${selected || "link"}](${url})`;
    }
    onChange(value.slice(0, start) + insert + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + insert.length, start + insert.length);
    });
  };

  return (
    <div className="editor">
      <div className="editor__toolbar">
        <button type="button" onClick={() => apply("wrap", "**")}><b>B</b></button>
        <button type="button" onClick={() => apply("wrap", "_")}><i>I</i></button>
        <button type="button" onClick={() => apply("wrap", "__")}><u>U</u></button>
        <button type="button" onClick={() => apply("prefix", "## ")}>Heading</button>
        <button type="button" onClick={() => apply("prefix", "• ")}>List</button>
        <button type="button" onClick={() => apply("link")}>Link</button>
      </div>
      <textarea id={id} ref={area} rows={7} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
