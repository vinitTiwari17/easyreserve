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
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-800">
      <nav className="sticky top-0 z-10 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-orange-600">
            <span>🍽️</span> EasyReserve
          </Link>
          <div className="flex items-center gap-4 text-sm">
            {user ? (
              <>
                <Link to="/my-bookings" className="font-medium hover:text-orange-600">
                  My bookings
                </Link>
                <span className="hidden text-gray-500 sm:inline">Hi, {user.name}</span>
                <button onClick={logout} className="rounded-full bg-gray-800 px-4 py-1.5 text-white hover:bg-gray-700">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="font-medium hover:text-orange-600">
                  Login
                </Link>
                <Link to="/register" className="rounded-full bg-orange-600 px-4 py-1.5 font-medium text-white hover:bg-orange-700">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl flex-1 p-6">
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

      <footer className="border-t bg-white py-6 text-center text-sm text-gray-500">
        Demo project with sample restaurants, built by Vinit Tiwari ·{" "}
        <a
          href="https://github.com/vinitTiwari17/easyreserve"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-orange-600 hover:underline"
        >
          GitHub
        </a>
      </footer>
    </div>
  );
}