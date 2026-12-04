// Choices of the forms (same values as the API).
export const CATEGORIES = [
  { value: "hackathon", label: "Hackathon" },
  { value: "scholarship", label: "Scholarship" },
  { value: "event", label: "Event" },
  { value: "club", label: "Club" },
];
export const STATUS_FILTER = [
  { value: "", label: "Status: all" },
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
];
export const TABS = [
  { value: "", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "draft", label: "Drafts" },
  { value: "expired", label: "Expired" },
  { value: "rejected", label: "Rejected" },
];
export const ORDERINGS = [
  { value: "newest", label: "Date: newest" },
  { value: "oldest", label: "Date: oldest" },
  { value: "deadline", label: "Deadline: soonest" },
  { value: "views", label: "Most viewed" },
];
export const LEVELS = [
  { value: "bachelor", label: "Bachelor's degree" },
  { value: "master", label: "Master" },
  { value: "phd", label: "PhD" },
];
export const FUNDING = [
  { value: "fully_funded", label: "Fully funded" },
  { value: "stipend", label: "Stipend" },
  { value: "prize", label: "Prize" },
  { value: "free", label: "Free" },
];
export const REGIONS = [
  { value: "", label: "Choose a region" },
  ...["Algeria", "North Africa", "Africa", "Europe", "Middle East", "Worldwide"].map((r) => ({ value: r, label: r })),
];
export const CURRENCIES = ["DZD", "EUR", "USD"];
export const ORG_TYPES = [
  { value: "university", label: "University" },
  { value: "company", label: "Company" },
  { value: "ngo", label: "NGO" },
  { value: "club", label: "Student club" },
];
