
// components/auth/RoleRoute.jsx


import { Navigate, useLocation } from "react-router-dom";
import { useAuth }               from "../../context/AuthContext";
import { normaliseRole, hasMinRole } from "../../constants/roles";

const RoleRoute = ({ minRole = "staff", children }) => {
  const { user }   = useAuth();
  const location   = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const role = normaliseRole(user?.role);

  if (!hasMinRole(role, minRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default RoleRoute;