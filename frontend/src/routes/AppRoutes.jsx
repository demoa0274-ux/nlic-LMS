import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "../components/auth/ProtectedRoute";
import RoleRoute from "../components/auth/RoleRoute";

import Landing from "../pages/dashboard/Landing";
import LoginPage from "../pages/auth/Login";
import RegisterPage from "../pages/auth/Register";
import Logout from "../pages/auth/Logout";
import ProfilePage from "../pages/profile/ProfilePage";

import UserDashboard from "../pages/dashboard/UserDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";
import UsersPage from "../pages/users/UsersPage";
import DepartmentDashboard from "../pages/departments/DepartmentDashboard";
import DocumentsPage from "../pages/documents/DocumentsPage";
import NotificationPage from "../pages/Notification/NotificationsPage";

import MemoPage from "../pages/Memo/MemoPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/logout" element={<Logout />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <UserDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/documents"
        element={
          <ProtectedRoute>
            <DocumentsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/memos"
        element={
          <ProtectedRoute>
            <MemoPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <RoleRoute minRole="unit_head">
              <UsersPage />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/departments"
        element={
          <ProtectedRoute>
            <RoleRoute minRole="unit_head">
              <DepartmentDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleRoute minRole="executive">
              <AdminDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;