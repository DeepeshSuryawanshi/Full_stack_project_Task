import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuthContext';

/**
 * PublicRoute component - Only allows access to unauthenticated users
 * Redirects authenticated users to dashboard
 */
export default function PublicRoute() {
    const { isAuthenticated, isLoading } = useAuth();

    // Show loading spinner while checking authentication
    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    // If authenticated, redirect to dashboard; otherwise render public routes
    return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}