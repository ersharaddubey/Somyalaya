import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
const ProtectedRoute = ({
  children,
  role
}) => {
  const {
    user,
    token,
    loading
  } = useSelector(state => state.auth);
  if (token && !user && loading) return <div className="flex items-center justify-center min-h-screen bg-obsidianplum">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-creamypeach-dark"></div>
    </div>;
  if (!token) return <Navigate to="/login" replace />;
  if (token && !user) return <div className="flex items-center justify-center min-h-screen bg-obsidianplum">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-creamypeach-dark"></div>
    </div>;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return children;
};
export default ProtectedRoute;
