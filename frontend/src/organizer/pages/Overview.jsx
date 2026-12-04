import { Link } from "react-router-dom";
import { getDashboard, listPublications } from "../api";
import ViewsChart from "../components/charts/ViewsChart";
import KpiCard from "../components/ui/KpiCard";
import ErrorState from "../components/ui/ErrorState";
import Icon from "../components/ui/Icon";
import Spinner from "../components/ui/Spinner";
import PublicationTable from "../components/publications/PublicationTable";
import { BASE_PATH } from "../config";
import { useAsync } from "../hooks/useAsync";
import { spaced } from "../utils/format";
import { stagger } from "../utils/icons";

/** Overview: greeting, 4 KPI cards, 30-day views chart and the latest publications. */
export default function Overview() {
  const { data, error, reload } = useAsync(
    async () => {
      const [dashboard, latest] = await Promise.all([getDashboard(), listPublications({ ordering: "newest" })]);
      return { dashboard, latest };
    },
    []
  );

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Spinner />;

  const { dashboard, latest } = data;
  const kpis = dashboard.kpis;
  const change = kpis.views_change_percent;

  return (
    <>
      <section className="hero-banner animate" style={stagger(0)}>
        <div>
          <p className="eyebrow eyebrow--light">Overview</p>
          <h2 className="hero-banner__title">Hello, {dashboard.organization.name} <span className="wave">👋</span></h2>
          <p className="hero-banner__text">Your next projects start here.</p>
        </div>
        <Link to={`${BASE_PATH}/publications/new`} className="btn btn--lavender"><Icon name="plus" /> New publication</Link>
      </section>

      <section className="kpis">
        <KpiCard index={1} title="Live publications" icon="book" color="blue" value={kpis.live_publications}
          note={`${kpis.new_live_this_month} new this month`} tone="good" />
        <KpiCard index={2} title="Total views" icon="globe" color="pink" value={kpis.total_views}
          note={change === null ? "No data for the previous period" : `${change >= 0 ? "+" : ""}${change}% over the period`}
          tone={change === null ? "" : change >= 0 ? "good" : "bad"} />
        <KpiCard index={3} title="Saves" icon="medal" color="mint" value={kpis.saves}
          note={`+${spaced(kpis.saves_this_month)} this month`} tone="good" />
        <KpiCard index={4} title="Pending publications" icon="calendar" color="yellow" value={kpis.pending_publications}
          note="Under review" tone="warn" />
      </section>

      <section className="card chart-card animate" style={stagger(5)}>
        <h3 className="h3">Views over 30 days</h3>
        <ViewsChart data={dashboard.views_chart} />
      </section>

      <section className="section animate" style={stagger(6)}>
        <header className="section__head">
          <div>
            <h2 className="display">My <em>publications</em></h2>
            <p className="muted">Manage your opportunities, from draft to publication.</p>
          </div>
          <Link to={`${BASE_PATH}/publications`} className="btn btn--ghost">See all {latest.count} <Icon name="arrow" /></Link>
        </header>
        <PublicationTable publications={latest.results} onChanged={reload} />
      </section>
    </>
  );
}
