import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Import pages
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import RiderDashboard from './pages/RiderDashboard';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import BookRide from './pages/BookRide';
import RideDetails from './pages/RideDetails';
import Profile from './pages/Profile';
import LoadingSpinner from './components/LoadingSpinner';

// Import components
import Navigation from './components/Navigation';
import ProtectedRoute from './components/ProtectedRoute';

// Main App component
const AppContent = () => {
  const { currentUser, userRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {currentUser && <Navigation />}
        
        <main className="container mx-auto px-4 py-8">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={
              currentUser ? <Navigate to="/dashboard" replace /> : <Login />
            } />
            <Route path="/signup" element={
              currentUser ? <Navigate to="/dashboard" replace /> : <SignUp />
            } />
            
            {/* Protected routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                {userRole === 'rider' && <RiderDashboard />}
                {userRole === 'driver' && <DriverDashboard />}
                {userRole === 'admin' && <AdminDashboard />}
                {!userRole && <Navigate to="/login" replace />}
              </ProtectedRoute>
            } />
            
            <Route path="/book-ride" element={
              <ProtectedRoute requiredRole="rider">
                <BookRide />
              </ProtectedRoute>
            } />
            
            <Route path="/rides/:id" element={
              <ProtectedRoute>
                <RideDetails />
              </ProtectedRoute>
            } />
            
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            
            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />
            
            {/* Default redirect */}
            <Route path="/" element={
              currentUser ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            } />
            
            {/* 404 route */}
            <Route path="*" element={
              <div className="text-center py-12">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-gray-600 mb-8">Page not found</p>
                <button
                  onClick={() => window.history.back()}
                  className="btn btn-primary"
                >
                  Go Back
                </button>
              </div>
            } />
          </Routes>
        </main>
        
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#22c55e',
                secondary: '#fff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </Router>
  );
};

// Root App component with providers
const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;