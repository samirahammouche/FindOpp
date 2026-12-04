import { BLOB, CATEGORY_STYLE, COLORS, ICONS } from "../../utils/icons";

/** Hand-drawn style icon on a colored blob. */
export default function Doodle({ name, color = "blue", size = 44 }) {
  const [fill, stroke] = COLORS[color] || COLORS.blue;
  return (
    <svg className="doodle" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={BLOB} fill={fill} transform="translate(-1 1)" />
      <path d={ICONS[name] || ""} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CategoryDoodle({ category, size = 44 }) {
  const [name, color] = CATEGORY_STYLE[category] || ["book", "blue"];
  return <Doodle name={name} color={color} size={size} />;
}
