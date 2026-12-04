import { Navigate, Route, Routes } from "react-router-dom";
import AuthGate from "./auth/AuthGate";
import Layout from "./components/layout/Layout";
import { BASE_PATH } from "./config";
import { ToastProvider } from "./context/ToastContext";
import MyPublications from "./pages/MyPublications";
import NotFound from "./pages/NotFound";
import Overview from "./pages/Overview";
import Profile from "./pages/Profile";
import ProfileEdit from "./pages/ProfileEdit";
import PublicationForm from "./pages/PublicationForm";

/**
 * The whole organizer space. Mount it in a router under /organizer:
 *     <Route path="/organizer/*" element={<OrganizerApp />} />
 */
export default function OrganizerApp() {
  return (
    <ToastProvider>
      <AuthGate>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Overview />} />
            <Route path="publications" element={<MyPublications />} />
            <Route path="publications/new" element={<PublicationForm />} />
            <Route path="publications/:id/edit" element={<PublicationForm />} />
            <Route path="profile" element={<Profile />} />
            <Route path="profile/edit" element={<ProfileEdit />} />
            <Route path="settings" element={<Navigate to={`${BASE_PATH}/profile#settings`} replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthGate>
    </ToastProvider>
  );
}
