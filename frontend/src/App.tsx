import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from 'sonner';
//  pages 
import LoginPage from "./pages/login";
import ProtectedRoute from "./components/ProtectedRoute";
// import PublicRoute from "./components/PublicRoute";
import Dashboard from "./pages/Dashboard";
import AddCategory from "./pages/AddCategory";
import EditCategory from "./pages/EditCategory";
// Context
import { AuthProvider } from '@/contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Toaster richColors position="top-right" expand={true} />
      <Router>
        <Routes>
          {/* Public Routes (only accessible when not authenticated) */}
          <Route>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Protected Routes (only accessible when authenticated) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/dashboard/addcategory" element={<AddCategory />} />
            <Route path="/dashboard/cateogry/edit/:id?" element={<EditCategory />} />
            {/* Add more protected routes here */}
            {/* <Route path="/profile" element={<ProfilePage />} /> */}
            {/* <Route path="/settings" element={<SettingsPage />} /> */}
          </Route>

          {/* Root route - redirect to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Catch all other routes - redirect to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
