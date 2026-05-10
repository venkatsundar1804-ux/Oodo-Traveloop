import { AnimatePresence } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import LoadingScreen from "./components/LoadingScreen.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import AppLayout from "./layouts/AppLayout.jsx";
import ActivitySearchPage from "./pages/ActivitySearchPage.jsx";
import AdminAnalyticsPage from "./pages/AdminAnalyticsPage.jsx";
import BudgetManagementPage from "./pages/BudgetManagementPage.jsx";
import CreateTripPage from "./pages/CreateTripPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ItineraryBuilderPage from "./pages/ItineraryBuilderPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MyTripsPage from "./pages/MyTripsPage.jsx";
import PackingChecklistPage from "./pages/PackingChecklistPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import PublicSharedItineraryPage from "./pages/PublicSharedItineraryPage.jsx";
import TripJournalPage from "./pages/TripJournalPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import TripDetailsPage from "./pages/TripDetailsPage.jsx";

function ProtectedRoute({ children }) {
  const { token, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingScreen title="Entering Traveloop" subtitle="Restoring your workspace and travel plans." />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/shared/:shareToken" element={<PublicSharedItineraryPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="admin/analytics" element={<AdminAnalyticsPage />} />
          <Route path="activities" element={<ActivitySearchPage />} />
          <Route path="budgets" element={<BudgetManagementPage />} />
          <Route path="itinerary-builder" element={<ItineraryBuilderPage />} />
          <Route path="packing" element={<PackingChecklistPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="trips" element={<MyTripsPage />} />
          <Route path="trips/new" element={<CreateTripPage />} />
          <Route path="trips/:tripId/edit" element={<CreateTripPage />} />
          <Route path="trips/:tripId/journal" element={<TripJournalPage />} />
          <Route path="trips/:tripId" element={<TripDetailsPage />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}
