import { useRef, useState } from "react";
import { useClickOutside } from "../../hooks/useClickOutside";

/** The ⋯ menu of a table row. `items` = [{label, onClick, danger}] */
export default function RowMenu({ items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false), open);

  return (
    <div className="menu" ref={ref}>
      <button type="button" className="menu__toggle" aria-label="More actions" aria-expanded={open} onClick={() => setOpen(!open)}>
        ⋯
      </button>
      {open && (
        <div className="menu__list">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              className={item.danger ? "danger" : ""}
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
