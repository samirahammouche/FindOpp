import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import OrganizerApp from "./OrganizerApp";
import { BASE_PATH } from "./config";
import "./styles/findopp.css";

// Standalone entry: the organizer space on its own.
// In the team's frontend, mount <OrganizerApp /> under /organizer/* instead of using this file.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Navigate to={BASE_PATH} replace />} />
        <Route path={`${BASE_PATH}/*`} element={<OrganizerApp />} />
        <Route path="*" element={<Navigate to={BASE_PATH} replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
