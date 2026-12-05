import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";

import HomePage from "./features/home/page/Home";
import EventsPage from "./features/events/page/EventsPage";
import EventDetailPage from "./features/events/page/EventDetailPage";
import LoginPage from "./features/auth/page/LoginPage";
import SignupPage from "./features/auth/page/SignupPage";
import AuthCallbackPage from "./features/auth/page/AuthCallbackPage";
import CheckoutPage from "./features/checkout/page/CheckoutPage";
import TicketPage from "./features/tickets/page/TicketPage";
import OrderHistoryPage from "./features/orders/page/OrderHistoryPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:eventId" element={<EventDetailPage />} />
        <Route path="/events/:eventId/checkout" element={<CheckoutPage />} />
        <Route path="/orders/:orderId/ticket" element={<TicketPage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
        <Route path="/matchs" element={<Navigate to="/events" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
      </Routes>
    </Router>
  );
}

export default App;