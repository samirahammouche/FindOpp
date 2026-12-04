import { useState } from "react";

/** "Fields of study": type a field and press Enter (or comma). Backspace removes the last one. */
export default function TagsInput({ id, tags, onChange }) {
  const [text, setText] = useState("");

  const add = () => {
    const tag = text.replace(",", "").trim();
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setText("");
  };

  return (
    <div className="tags">
      {tags.map((tag, index) => (
        <span className="tag" key={tag}>
          {tag}
          <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(tags.filter((_, i) => i !== index))}>×</button>
        </span>
      ))}
      <input
        id={id}
        type="text"
        placeholder="Type a field and press Enter"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={add}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add();
          }
          if (event.key === "Backspace" && !text && tags.length) onChange(tags.slice(0, -1));
        }}
      />
    </div>
  );
}
