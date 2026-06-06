import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import AppContext from "../context/AppContext";

const ProtectedRoute = ({ allowedRoles }) => {
  const { authdata, authLoading } = useContext(AppContext);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700"></div>
      </div>
    );
  }

  if (!authdata?.authtoken) {
    return <Navigate to="/auth/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(authdata?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
