import { request } from "./client";

/** Overview: KPIs + views chart. */
export const getDashboard = (days = 30) => request("GET", "dashboard/", { params: { days } });
