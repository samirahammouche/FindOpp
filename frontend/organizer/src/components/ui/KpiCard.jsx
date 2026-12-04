import { useCountUp } from "../../hooks/useCountUp";
import { spaced } from "../../utils/format";
import { stagger } from "../../utils/icons";
import Doodle from "./Doodle";

/** One of the 4 cards of the Overview. `tone` = good | bad | warn | "" */
export default function KpiCard({ title, icon, color, value, note, tone = "", index = 0 }) {
  const shown = useCountUp(value);
  return (
    <article className="kpi animate" style={stagger(index)}>
      <header>
        <span>{title}</span>
        <Doodle name={icon} color={color} size={44} />
      </header>
      <strong className="kpi__value">{spaced(shown)}</strong>
      <p className={`kpi__note ${tone ? `kpi__note--${tone}` : ""}`}>{note}</p>
    </article>
  );
}
