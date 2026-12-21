import type { ReactElement } from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Auth from "./pages/Auth";
import Restaurants from "./pages/Restaurants";
import Restaurant from "./pages/Restaurant";
import MyBookings from "./pages/MyBookings";

function Protected({ children }: { children: ReactElement }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6">Loading...</p>;
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow">
        <Link to="/" className="text-xl font-bold text-orange-600">
          EasyReserve
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link to="/my-bookings">My bookings</Link>
              <span className="text-gray-500">Hi, {user.name}</span>
              <button onClick={logout} className="rounded bg-gray-800 px-3 py-1 text-white">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="rounded bg-orange-600 px-3 py-1 text-white">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
      <main className="mx-auto max-w-5xl p-6">
        <Routes>
          <Route path="/" element={<Restaurants />} />
          <Route path="/restaurants/:id" element={<Restaurant />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route
            path="/my-bookings"
            element={
              <Protected>
                <MyBookings />
              </Protected>
            }
          />
        </Routes>
      </main>
    </div>
  );
}