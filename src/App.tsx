import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";

import RequireAuth from "@/components/RequireAuth";
import RequireAdmin from "@/features/admin/components/RequireAdmin";
import HomePage from "./features/home/page/Home";
import EventsPage from "./features/events/page/EventsPage";
import EventDetailPage from "./features/events/page/EventDetailPage";
import LoginPage from "./features/auth/page/LoginPage";
import SignupPage from "./features/auth/page/SignupPage";
import AuthCallbackPage from "./features/auth/page/AuthCallbackPage";
import CheckoutPage from "./features/checkout/page/CheckoutPage";
import TicketPage from "./features/tickets/page/TicketPage";
import OrderHistoryPage from "./features/orders/page/OrderHistoryPage";
import AdminDashboardPage from "./features/admin/page/AdminDashboardPage";
import AdminEventDetailPage from "./features/admin/page/AdminEventDetailPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:eventId" element={<EventDetailPage />} />
        <Route
          path="/events/:eventId/checkout"
          element={(
            <RequireAuth>
              <CheckoutPage />
            </RequireAuth>
          )}
        />
        <Route
          path="/orders/:orderId/ticket"
          element={(
            <RequireAuth>
              <TicketPage />
            </RequireAuth>
          )}
        />
        <Route
          path="/orders"
          element={(
            <RequireAuth>
              <OrderHistoryPage />
            </RequireAuth>
          )}
        />
        <Route path="/matchs" element={<Navigate to="/events" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <RequireAuth>
                <AdminDashboardPage />
              </RequireAuth>
            </RequireAdmin>
          }
        />
        <Route path="/admin/events" element={<Navigate to="/admin" replace />} />
        <Route
          path="/admin/events/:eventId"
          element={
            <RequireAdmin>
              <RequireAuth>
                <AdminEventDetailPage />
              </RequireAuth>
            </RequireAdmin>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;