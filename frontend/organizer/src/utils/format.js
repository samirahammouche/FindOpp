// Display helpers (same output as the template filters of the Django version).

/** 24860 -> "24 860" (French style thousands, like the design). */
export function spaced(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value ?? "");
  return String(Math.trunc(number)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");   // always group: "1 687"
}

/** '2027-01-15' -> '15 Jan 2027' */
export function shortDate(value) {
  if (!value) return "—";
  const day = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(day.getTime())) return String(value);
  return `${day.getDate()} ${day.toLocaleString("en-GB", { month: "short" })} ${day.getFullYear()}`;
}

/** '2027-01-15' -> '15 January 2027' (or '15 January' without the year) */
export function longDate(iso, withYear = true) {
  if (!iso) return "";
  const options = withYear ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" };
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", options);
}

/** Image URL from the API ("/organizer-media/x.jpg"): served by the same address (proxy / gateway). */
export const media = (url) => url || "";

export const plural = (count) => (count === 1 ? "" : "s");
