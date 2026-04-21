import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import RestaurantLayout from './layouts/RestaurantLayout';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import BillingPage from './pages/BillingPage';
import CustomerMenuPage from './pages/CustomerMenuPage';
import HomePage from './pages/HomePage';
import MenuManagementPage from './pages/MenuManagementPage';
import OrderManagementPage from './pages/OrderManagementPage';
import RestaurantDashboardPage from './pages/RestaurantDashboardPage';
import RestaurantLoginPage from './pages/RestaurantLoginPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute tokenKey="admin_token">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
      </Route>

      <Route path="/restaurant/login" element={<RestaurantLoginPage />} />
      <Route
        path="/restaurant"
        element={
          <ProtectedRoute tokenKey="restaurant_token">
            <RestaurantLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RestaurantDashboardPage />} />
        <Route path="orders" element={<OrderManagementPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="menu" element={<MenuManagementPage />} />
      </Route>

      <Route path="/customer" element={<CustomerMenuPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
