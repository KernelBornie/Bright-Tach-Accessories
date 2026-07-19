import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import PublicStorefront from "./pages/PublicStorefront";
import CustomerPortal from "./pages/CustomerPortal";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Private route wrapper – guards routes based on authentication and role
function PrivateRoute({ children, requireAdmin = false }: { children: JSX.Element; requireAdmin?: boolean }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-sm text-slate-400">Loading your session...</p>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" />;
  if (requireAdmin && user.role !== "Admin") return <Navigate to="/customer" />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicStorefront />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer area – requires login */}
          <Route
            path="/customer/*"
            element={
              <PrivateRoute>
                <CustomerPortal />
              </PrivateRoute>
            }
          />

          {/* Admin area – requires admin role */}
          <Route
            path="/admin/*"
            element={
              <PrivateRoute requireAdmin>
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}