/**
 * Route configuration for the application
 */

export const ROUTES = {
  // Public routes
  LOGIN: '/login',
  
  // Protected routes
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  
  // API routes
  API: {
    LOGIN: '/user/login',
    LOGOUT: '/user/logout',
    PROFILE: '/user/profile',
  }
} as const;

/**
 * Check if a route is protected (requires authentication)
 */
export const isProtectedRoute = (pathname: string): boolean => {
  const protectedRoutes = [
    ROUTES.DASHBOARD,
    ROUTES.PROFILE,
    ROUTES.SETTINGS,
  ];
  
  return protectedRoutes.some(route => pathname.startsWith(route));
};

/**
 * Check if a route is public (no authentication required)
 */
export const isPublicRoute = (pathname: string): boolean => {
  const publicRoutes: string[] = [
    ROUTES.LOGIN,
  ];
  
  return publicRoutes.includes(pathname);
};

/**
 * Get the default redirect path based on authentication status
 */
export const getDefaultRedirectPath = (isAuthenticated: boolean): string => {
  return isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN;
};