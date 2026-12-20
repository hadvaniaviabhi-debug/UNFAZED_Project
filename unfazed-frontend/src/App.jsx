
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import Clients from "./pages/clients/Clients";
import ClientDetails from "./pages/clients/ClientDetails";
import Appointments from "./pages/appointments/Appointments";
import Payments from "./pages/payments/Payments";
import Settings from "./pages/settings/Settings";
import PublicProfile from "./pages/PublicProfile";
import Reports from "./pages/reports/Reports";
import Availability from "./pages/Availability";
import SessionNotes from "./pages/SessionNotes";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/:id" element={<ClientDetails />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/availability" element={<Availability />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/session-notes" element={<SessionNotes />} />
        </Route>

        {/* Public Profile */}
        <Route path="/therapist/:slug" element={<PublicProfile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
