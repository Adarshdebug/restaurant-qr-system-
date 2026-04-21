import { Navigate, useLocation } from 'react-router-dom';

function ProtectedRoute({ tokenKey, children }) {
  const location = useLocation();
  const token = localStorage.getItem(tokenKey);

  if (!token) {
    const loginPath = tokenKey === 'admin_token' ? '/admin/login' : '/restaurant/login';
    return <Navigate to={loginPath} replace state={{ from: location }} />;
  }

  return children;
}

export default ProtectedRoute;
