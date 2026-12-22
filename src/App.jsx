import { Routes, Route } from "react-router-dom";
import { useAuth } from "./contexts/authContext";
import Login from "./components/auth/login";
import Register from "./components/auth/register";
import Header from "./components/header/header";
import Footer from "./components/Footer";
import CalendarPage from "./components/CalendarPage";
import CreateEventPage from "./pages/CreateEventPage";
import GenreDayPage from "./pages/GenreDayPage";
import ProfilePage from "./pages/ProfilePage";
import ForgotPassword from "./pages/ForgotPassword";
import "./css/App.css";
import "./css/AppLayout.css";
import "./css/PageShell.css";

function App() {
  useAuth();
  return (
    <div className="app-layout">
      <Header />
      <div className="app-main">
        <Routes>
          <Route path="/" element={<CalendarPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/create-event" element={<CreateEventPage />} />
          <Route path="/day/:date" element={<GenreDayPage />} />
          <Route path="/day/:date/:genre" element={<GenreDayPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default App;
