import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
// user routes
import UserDashboard from "./pages/user/UserDashboard.jsx";
import SearchParking from "./pages/user/SearchParking.jsx";
import ParkingDetails from "./pages/user/ParkingDetails.jsx";
import MyBookings from "./pages/user/MyBookings.jsx";
import BookingCheckout from "./pages/user/BookingCheckout.jsx";
// owner routes
import OwnerDashboard from "./pages/owner/OwnerDashboard.jsx";
import AddParkingSpace from "./pages/owner/AddParkingSpace.jsx";
import OwnerBookings from "./pages/owner/OwnerBookings.jsx";
import ManageSpace from "./pages/owner/ManageSpace.jsx";
import Earnings from "./pages/owner/Earnings.jsx";
import AvailabilityCalendar from "./pages/owner/AvailabilityCalendar.jsx";
// admin routes
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import VerifyListings from "./pages/admin/VerifyListings.jsx";
import VerifyOwners from "./pages/admin/VerifyOwner.jsx";
import AdminBookings from "./pages/admin/AdminBookings.jsx";

const AppRoutes = () => {
  return (
    <Routes>
      {/* main routes  */}
      <Route path="/">{<LandingPage />}</Route>
      <Route path="/login">{<LoginPage />}</Route>
      <Route path="/register">{<RegisterPage />}</Route>
      {/* User routes */}
      <Route path="/user/dashboard">{<UserDashboard />}</Route>
      <Route path="/user/search">{<SearchParking />}</Route>
      <Route path="/user/parking/:id">{<ParkingDetails />}</Route>
      <Route path="/user/bookings">{<MyBookings />}</Route>
      <Route path="/user/booking/:id">{<BookingCheckout />}</Route>
      {/* Owner routes */}
      <Route path="/owner/dashboard">{<OwnerDashboard />}</Route>
      <Route path="/owner/spaces/add">{<AddParkingSpace />}</Route>
      <Route path="/owner/bookings">{<OwnerBookings />}</Route>
      <Route path="/owner/spaces">{<ManageSpace />}</Route>
      <Route path="/owner/earnings">{<Earnings />}</Route>
      <Route path="/owner/calendar">{<AvailabilityCalendar />}</Route>
      {/* admin routes */}
      <Route path="/admin/dashboard">{<AdminDashboard />}</Route>
      <Route path="/admin/users">{<ManageUsers />}</Route>
      <Route path="/admin/verify-listings">{<VerifyListings />}</Route>
      <Route path="/admin/verify-owners">{<VerifyOwners />}</Route>
      <Route path="/admin/bookings">{<AdminBookings />}</Route>
    </Routes>
  );
};

const App = () => {
  return <AppRoutes />;
};

export default App;
