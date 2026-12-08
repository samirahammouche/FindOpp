import { request } from "./client";
import { loadMyPublications } from "./publications";

/** Overview: KPIs + views chart. Live/pending counts come from event-service. */
export async function getDashboard(days = 30) {
  const [base, items] = await Promise.all([
    request("GET", "dashboard/", { params: { days } }),
    loadMyPublications(),
  ]);
  if (base && base.kpis) {
    base.kpis = {
      ...base.kpis,
      live_publications: items.filter((p) => p.status === "approved").length,
      pending_publications: items.filter((p) => p.status === "pending").length,
    };
  }
  return base;
}