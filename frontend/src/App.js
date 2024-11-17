import React from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import Auth from './components/Auth';
import HomePage from './pages/HomePage'; 
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './Routes/ProtectedRoute';
import Contact from './pages/Contact';
import EventDetail from './pages/EventDetails';
import NavBarUser from './components/NavBarUser';
import NavBarAdmin from './components/NavbarAdmin';
import AdminRoute from './Routes/AdminRoute';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ManageEvents from './pages/ManageEvents';
import ParticipantsPage from './pages/ParticipantsPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <MainRoutes />
      </Router>
    </AuthProvider>
  );
}

const MainRoutes = () => {
  const { user } = useAuth();
  const location = useLocation();

  const renderNavBar = () => {
    if (!user || location.pathname === '/auth') {
      return null;
    }
    return user.role === 'admin' ? <NavBarAdmin /> : <NavBarUser />;
  };

  return (
    <>
      {renderNavBar()}
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/participants/:id" element={<ParticipantsPage />} />
        <Route path="/event/:id" element={<EventDetail />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <ManageUsers />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/events"
          element={
            <AdminRoute>
              <ManageEvents />
            </AdminRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;
