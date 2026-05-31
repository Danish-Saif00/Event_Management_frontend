import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/common/Layout';
import { PageLoader } from './components/common';

// Auth
import { LoginPage, RegisterPage } from './pages/auth/AuthPages';

// Client
import ClientDashboard from './pages/client/Dashboard';
import { ClientEventsPage, CreateEventPage, EventDetailPage } from './pages/client/EventsPage';
import ClientBookingsPage from './pages/client/BookingsPage';
import { BrowseServicesPage, ClientPaymentsPage, ClientReviewsPage } from './pages/client/OtherClientPages';

// Vendor
import {
  VendorDashboard, VendorProfilePage, VendorServicesPage,
  VendorBookingsPage, VendorPaymentsPage, VendorReviewsPage
} from './pages/vendor/VendorPages';

// Admin
import {
  AdminDashboard, AdminCatalogPage, AdminVendorsPage,
  AdminBookingsPage, AdminPaymentsPage, AdminReviewsPage
} from './pages/admin/AdminPages';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    const redirect = user.role === 'ADMIN' ? '/admin/dashboard'
      : user.role === 'VENDOR' ? '/vendor/dashboard'
      : '/client/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return <Layout>{children}</Layout>;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) {
    const redirect = user.role === 'ADMIN' ? '/admin/dashboard'
      : user.role === 'VENDOR' ? '/vendor/dashboard'
      : '/client/dashboard';
    return <Navigate to={redirect} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Client */}
      <Route path="/client/dashboard" element={<ProtectedRoute role="CLIENT"><ClientDashboard /></ProtectedRoute>} />
      <Route path="/client/events" element={<ProtectedRoute role="CLIENT"><ClientEventsPage /></ProtectedRoute>} />
      <Route path="/client/events/new" element={<ProtectedRoute role="CLIENT"><CreateEventPage /></ProtectedRoute>} />
      <Route path="/client/events/:id" element={<ProtectedRoute role="CLIENT"><EventDetailPage /></ProtectedRoute>} />
      <Route path="/client/bookings" element={<ProtectedRoute role="CLIENT"><ClientBookingsPage /></ProtectedRoute>} />
      <Route path="/client/browse" element={<ProtectedRoute role="CLIENT"><BrowseServicesPage /></ProtectedRoute>} />
      <Route path="/client/payments" element={<ProtectedRoute role="CLIENT"><ClientPaymentsPage /></ProtectedRoute>} />
      <Route path="/client/reviews" element={<ProtectedRoute role="CLIENT"><ClientReviewsPage /></ProtectedRoute>} />

      {/* Vendor */}
      <Route path="/vendor/dashboard" element={<ProtectedRoute role="VENDOR"><VendorDashboard /></ProtectedRoute>} />
      <Route path="/vendor/profile" element={<ProtectedRoute role="VENDOR"><VendorProfilePage /></ProtectedRoute>} />
      <Route path="/vendor/services" element={<ProtectedRoute role="VENDOR"><VendorServicesPage /></ProtectedRoute>} />
      <Route path="/vendor/bookings" element={<ProtectedRoute role="VENDOR"><VendorBookingsPage /></ProtectedRoute>} />
      <Route path="/vendor/payments" element={<ProtectedRoute role="VENDOR"><VendorPaymentsPage /></ProtectedRoute>} />
      <Route path="/vendor/reviews" element={<ProtectedRoute role="VENDOR"><VendorReviewsPage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin/dashboard" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/catalog" element={<ProtectedRoute role="ADMIN"><AdminCatalogPage /></ProtectedRoute>} />
      <Route path="/admin/vendors" element={<ProtectedRoute role="ADMIN"><AdminVendorsPage /></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute role="ADMIN"><AdminBookingsPage /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute role="ADMIN"><AdminPaymentsPage /></ProtectedRoute>} />
      <Route path="/admin/reviews" element={<ProtectedRoute role="ADMIN"><AdminReviewsPage /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-light)',
              fontSize: '13px',
              fontFamily: 'var(--font-body)',
            },
            success: { iconTheme: { primary: 'var(--success)', secondary: 'var(--bg-card)' } },
            error: { iconTheme: { primary: 'var(--danger)', secondary: 'var(--bg-card)' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
