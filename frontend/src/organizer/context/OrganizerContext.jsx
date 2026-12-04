import { createContext, useContext } from "react";

// The organization of the signed-in organizer (name and logo of the sidebar, "verified" badge...).
export const OrganizerContext = createContext({ organization: null, setOrganization: () => {} });

export const useOrganizer = () => useContext(OrganizerContext);
