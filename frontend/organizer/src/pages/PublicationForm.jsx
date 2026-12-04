import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { APIError, getPublication } from "../api";
import ErrorState from "../components/ui/ErrorState";
import Spinner from "../components/ui/Spinner";
import PublicationEditor from "../components/publications/PublicationEditor";
import { BASE_PATH } from "../config";
import { useToast } from "../context/ToastContext";
import { useAsync } from "../hooks/useAsync";
import NotFound from "./NotFound";

/** /publications/new and /publications/:id/edit */
export default function PublicationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(() => (id ? getPublication(id) : Promise.resolve(null)), [id]);

  const expired = data?.status === "expired";
  useEffect(() => {
    if (!expired) return;
    toast.error("An expired publication can no longer be edited.");
    navigate(`${BASE_PATH}/publications`, { replace: true });
  }, [expired, navigate, toast]);

  if (error instanceof APIError && error.status === 404) return <NotFound />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || expired) return <Spinner />;
  return <PublicationEditor key={data?.id ?? "new"} publication={data} />;
}
