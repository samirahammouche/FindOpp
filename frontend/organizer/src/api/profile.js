import { request } from "./client";

export const getProfile = () => request("GET", "profile/");

export async function updateProfile(data, { logo, coverImage } = {}) {
  let profile = await request("PATCH", "profile/", { json: data });
  const files = {};
  if (logo) files.logo = logo;
  if (coverImage) files.cover_image = coverImage;
  if (Object.keys(files).length) profile = await request("PATCH", "profile/", { files });
  return profile;
}

export const getSettings = () => request("GET", "settings/");
export const updateSettings = (data) => request("PATCH", "settings/", { json: data });
