import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";

import HomePage from "./features/home/page/Home";
import EventsPage from "./features/events/page/EventsPage";
import EventDetailPage from "./features/events/page/EventDetailPage";import LoginPage from "./features/auth/page/LoginPage";
import SignupPage from "./features/auth/page/SignupPage";
import AuthCallbackPage from "./features/auth/page/AuthCallbackPage";
// import Ticket from "./features/tickets/component/Ticket";
// import RegisterForm from "./features/users/page/RegisterForm";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:eventId" element={<EventDetailPage />} />        <Route path="/matchs" element={<Navigate to="/events" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        {/* <Route path="/matchs/:matchId/form" element={<RegisterForm />} /> */}
        {/* <Route path="/matchs/:matchId/payment/:userId" element={<Payment />} /> */}
        {/* <Route path="/user/:userId/ticket" element={<Ticket />} /> */}
      </Routes>
    </Router>
  );
}

export default App;
