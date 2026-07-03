import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContextProvider.jsx";
import { useAuth } from "./context/useAuth.jsx";

// Pages
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";

// User Pages
import UserDashboard from "./pages/user/UserDashboard.jsx";
import SearchParking from "./pages/user/SearchParking.jsx";
import ParkingDetails from "./pages/user/ParkingDetails.jsx";
import BookingCheckout from "./pages/user/BookingCheckout.jsx";
import MyBookings from "./pages/user/MyBookings.jsx";

// Owner Pages
import OwnerDashboard from "./pages/owner/OwnerDashboard.jsx";
import ManageSpaces from "./pages/owner/ManageSpace.jsx";
import AddParkingSpace from "./pages/owner/AddParkingSpace.jsx";
import OwnerBookings from "./pages/owner/OwnerBookings";
import AvailabilityCalendar from "./pages/owner/AvailabilityCalendar.jsx";
import Earnings from "./pages/owner/Earnings.jsx";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import VerifyOwners from "./pages/admin/VerifyOwners.jsx";
import VerifyListings from "./pages/admin/VerifyListings.jsx";
import AdminBookings from "./pages/admin/AdminBookings.jsx";

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
};

function AppRoutes() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* User Routes */}
        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute role="user">
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/search"
          element={
            <ProtectedRoute role="user">
              <SearchParking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/parking/:id"
          element={
            <ProtectedRoute role="user">
              <ParkingDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/booking/:id"
          element={
            <ProtectedRoute role="user">
              <BookingCheckout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/bookings"
          element={
            <ProtectedRoute role="user">
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* Owner Routes */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute role="owner">
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/spaces"
          element={
            <ProtectedRoute role="owner">
              <ManageSpaces />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/spaces/add"
          element={
            <ProtectedRoute role="owner">
              <AddParkingSpace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/bookings"
          element={
            <ProtectedRoute role="owner">
              <OwnerBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/calendar"
          element={
            <ProtectedRoute role="owner">
              <AvailabilityCalendar />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/earnings"
          element={
            <ProtectedRoute role="owner">
              <Earnings />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/verify-owners"
          element={
            <ProtectedRoute role="admin">
              <VerifyOwners />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/verify-listings"
          element={
            <ProtectedRoute role="admin">
              <VerifyListings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute role="admin">
              <AdminBookings />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
