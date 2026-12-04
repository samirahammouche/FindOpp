import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { APIError, getCounts, listPublications } from "../api";
import ErrorState from "../components/ui/ErrorState";
import Spinner from "../components/ui/Spinner";
import Pagination from "../components/publications/Pagination";
import PublicationFilters from "../components/publications/PublicationFilters";
import PublicationTable from "../components/publications/PublicationTable";
import PublicationTabs from "../components/publications/PublicationTabs";
import { BASE_PATH, PAGE_SIZE } from "../config";
import { useAsync } from "../hooks/useAsync";
import { stagger } from "../utils/icons";

/** My publications: status tabs, filters, table and pagination. The filters live in the address (?status=...). */
export default function MyPublications() {
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get("search") || "",
    status: params.get("status") || "",
    category: params.get("category") || "",
    ordering: params.get("ordering") || "",
  };
  const page = Math.max(parseInt(params.get("page") || "1", 10) || 1, 1);

  // address of this page with some filters changed ("" removes a filter)
  const hrefFor = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    const query = next.toString();
    return `${BASE_PATH}/publications${query ? `?${query}` : ""}`;
  };
  const update = (changes) => setParams(new URL(hrefFor({ page: "", ...changes }), window.location.origin).searchParams);

  // search box: wait until the user stops typing
  const [search, setSearch] = useState(filters.search);
  useEffect(() => setSearch(filters.search), [filters.search]);
  useEffect(() => {
    if (search === filters.search) return undefined;
    const timer = setTimeout(() => update({ search }), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const { data, error, reload } = useAsync(async () => {
    let result;
    let current = page;
    try {
      result = await listPublications({ ...filters, page });
    } catch (e) {
      if (!(e instanceof APIError) || e.status !== 404 || page === 1) throw e;
      result = await listPublications(filters);          // page out of range -> first page
      current = 1;
    }
    return { result, counts: await getCounts(), page: current };
  }, [params.toString()]);

  if (error) return <ErrorState error={error} onRetry={reload} />;

  return (
    <>
      <header className="page-head animate" style={stagger(0)}>
        <h2 className="display">My <em>publications</em></h2>
        <p className="muted">Manage your opportunities, from draft to publication.</p>
      </header>

      {!data ? (
        <Spinner />
      ) : (
        <>
          <PublicationTabs counts={data.counts} current={filters.status} hrefFor={(status) => hrefFor({ status, page: "" })} />
          <PublicationFilters search={search} onSearch={setSearch} values={filters} onChange={(name, value) => update({ [name]: value })} />
          <PublicationTable publications={data.result.results} onChanged={reload} />
          <Pagination
            shown={data.result.results.length}
            count={data.result.count}
            page={data.page}
            last={Math.max(Math.ceil(data.result.count / PAGE_SIZE), 1)}
            hrefFor={(n) => hrefFor({ page: n === 1 ? "" : String(n) })}
          />
        </>
      )}
    </>
  );
}
