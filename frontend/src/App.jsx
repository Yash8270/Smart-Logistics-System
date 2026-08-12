import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Api from './context/Api.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { WebSocketProvider } from './context/WebSocketContext.jsx';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminOpsCenter from './pages/AdminOpsCenter';
import LogisticsControlTower from './pages/LogisticsControlTower';
import DigitalTwinMap from './pages/DigitalTwinMap';
import RouteOptimizationCenter from './pages/RouteOptimizationCenter';
import RouteVisualizationLab from './pages/RouteVisualizationLab';
import SmartLogisticsIntelligence from './pages/SmartLogisticsIntelligence';
import AdminDrivers from './pages/AdminDrivers';
import AdminWarehouses from './pages/AdminWarehouses';
import AdminInventory from './pages/AdminInventory';
import AdminProducts from './pages/AdminProducts';
import AdminDeliveries from './pages/AdminDeliveries';
import ProtectedRoute from './components/ProtectedRoute';

import AdminLayout from './layouts/AdminLayout';
import CustomerLayout from './layouts/CustomerLayout';
import DriverLayout from './layouts/DriverLayout';

import CustomerDashboard from './pages/CustomerDashboard';
import CustomerProducts from './pages/CustomerProducts';
import CustomerCreateOrder from './pages/CustomerCreateOrder';
import CustomerMyOrders from './pages/CustomerMyOrders';
import CustomerTrackDelivery from './pages/CustomerTrackDelivery';
import CustomerNotifications from './pages/CustomerNotifications';
import CustomerProfile from './pages/CustomerProfile';
import CustomerSettings from './pages/CustomerSettings';

import DriverDashboard from './pages/DriverDashboard';
import DriverAssignedDeliveries from './pages/DriverAssignedDeliveries';
import DriverCurrentDelivery from './pages/DriverCurrentDelivery';
import DriverDeliveryHistory from './pages/DriverDeliveryHistory';
import DriverProfile from './pages/DriverProfile';
import DriverSettings from './pages/DriverSettings';

import PlaceholderPage from './pages/PlaceholderPage';
import NotFoundPage from './pages/NotFoundPage';
import GlobalLoadingBar from './components/GlobalLoadingBar';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <WebSocketProvider>
        <Api>
          <GlobalLoadingBar />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<MainLayout />}>
                <Route index element={<LandingPage />} />
              </Route>
              
              <Route path="/auth" element={<AuthLayout />}>
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />
                <Route path="reset-password" element={<ResetPasswordPage />} />
              </Route>
  
              {/* General Dashboard Route (Redirects based on role) */}
              <Route element={<ProtectedRoute allowedRoles={[]} />}>
                <Route path="/dashboard" element={<div>Redirecting...</div>} />
              </Route>
  
              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="/admin/dashboard" element={<AdminOpsCenter />} />
                  <Route path="/admin/control-tower" element={<LogisticsControlTower />} />
                  <Route path="/admin/digital-twin" element={<DigitalTwinMap />} />
                  <Route path="/admin/routes" element={<RouteOptimizationCenter />} />
                  <Route path="/admin/routes/lab" element={<RouteVisualizationLab />} />
                  <Route path="/admin/intelligence" element={<SmartLogisticsIntelligence />} />
                  <Route path="/admin/drivers" element={<AdminDrivers />} />
                  <Route path="/admin/warehouses" element={<AdminWarehouses />} />
                  <Route path="/admin/products" element={<AdminProducts />} />
                  <Route path="/admin/inventory" element={<AdminInventory />} />
                  <Route path="/admin/deliveries" element={<AdminDeliveries />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Route>
  
              {/* Customer Routes */}
              <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
                <Route element={<CustomerLayout />}>
                  <Route path="/customer" element={<Navigate to="/customer/dashboard" replace />} />
                  <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                  <Route path="/customer/products" element={<CustomerProducts />} />
                  <Route path="/customer/create-order" element={<CustomerCreateOrder />} />
                  <Route path="/customer/orders" element={<CustomerMyOrders />} />
                  <Route path="/customer/track-delivery" element={<CustomerTrackDelivery />} />
                  <Route path="/customer/notifications" element={<CustomerNotifications />} />
                  <Route path="/customer/profile" element={<CustomerProfile />} />
                  <Route path="/customer/settings" element={<CustomerSettings />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Route>
  
              {/* Driver Routes */}
              <Route element={<ProtectedRoute allowedRoles={['DRIVER']} />}>
                <Route element={<DriverLayout />}>
                  <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
                  <Route path="/driver/dashboard" element={<DriverDashboard />} />
                  <Route path="/driver/assigned-deliveries" element={<DriverAssignedDeliveries />} />
                  <Route path="/driver/current-delivery" element={<DriverCurrentDelivery />} />
                  <Route path="/driver/delivery-history" element={<DriverDeliveryHistory />} />
                  <Route path="/driver/profile" element={<DriverProfile />} />
                  <Route path="/driver/settings" element={<DriverSettings />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Route>
  
              {/* Global Not Found */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </Api>
      </WebSocketProvider>
    </AuthProvider>
  );
}

export default App;
