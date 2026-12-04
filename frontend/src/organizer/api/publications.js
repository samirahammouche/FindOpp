import { request } from "./client";

/** Paginated list: {count, next, previous, results}. */
export const listPublications = (params) => request("GET", "publications/", { params });
export const getCounts = () => request("GET", "publications/counts/");
export const getPublication = (id) => request("GET", `publications/${id}/`);

const uploadCover = (id, file) => request("PATCH", `publications/${id}/`, { files: { cover_image: file } });

export async function createPublication(data, cover) {
  let publication = await request("POST", "publications/", { json: data });
  if (cover) publication = await uploadCover(publication.id, cover);
  return publication;
}

export async function updatePublication(id, data, cover) {
  let publication = await request("PATCH", `publications/${id}/`, { json: data });
  if (cover) publication = await uploadCover(id, cover);
  return publication;
}

export const deletePublication = (id) => request("DELETE", `publications/${id}/`);
export const submitPublication = (id) => request("POST", `publications/${id}/submit/`);
export const duplicatePublication = (id) => request("POST", `publications/${id}/duplicate/`);
