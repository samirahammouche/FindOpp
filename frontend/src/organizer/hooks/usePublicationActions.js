import { useNavigate } from "react-router-dom";
import { APIError, deletePublication, duplicatePublication, submitPublication } from "../api";
import { BASE_PATH } from "../config";
import { useToast } from "../context/ToastContext";

/** Buttons of the ⋯ menu: submit, duplicate, delete. `onChanged` reloads the list. */
export function usePublicationActions(onChanged) {
  const toast = useToast();
  const navigate = useNavigate();

  async function submit(publication) {
    try {
      await submitPublication(publication.id);
      toast.success("Publication submitted for review.");
      onChanged();
    } catch (error) {
      if (!(error instanceof APIError) || error.status !== 400) throw error;
      if (error.data && typeof error.data === "object" && "detail" in error.data) {
        toast.error("Only a draft or a rejected publication can be submitted.");      // wrong status
      } else {
        toast.error("This publication is incomplete. Fill in the missing fields.");  // missing fields
        navigate(`${BASE_PATH}/publications/${publication.id}/edit`);
      }
    }
  }

  async function duplicate(publication) {
    const copy = await duplicatePublication(publication.id);
    toast.success(`Draft “${copy.title}” created.`);
    onChanged();
  }

  async function remove(publication) {
    if (!window.confirm(`Delete “${publication.title}”? This cannot be undone.`)) return;
    await deletePublication(publication.id);
    toast.success(`“${publication.title}” was deleted.`);
    onChanged();
  }

  return { submit, duplicate, remove };
}
