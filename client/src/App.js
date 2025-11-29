import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FamilyManagement from './pages/FamilyManagement';
import RoomReservations from './pages/RoomReservations';
import SeatingArrangement from './pages/SeatingArrangement';
import Events from './pages/Events';
import Birthdays from './pages/Birthdays';
import SystemManagement from './pages/SystemManagement';
import { AuthProvider, useAuth } from './context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/family" element={<PrivateRoute><FamilyManagement /></PrivateRoute>} />
      <Route path="/reservations" element={<PrivateRoute><RoomReservations /></PrivateRoute>} />
      <Route path="/seating" element={<PrivateRoute><SeatingArrangement /></PrivateRoute>} />
      <Route path="/events" element={<PrivateRoute><Events /></PrivateRoute>} />
      <Route path="/birthdays" element={<PrivateRoute><Birthdays /></PrivateRoute>} />
      <Route path="/system" element={<PrivateRoute><SystemManagement /></PrivateRoute>} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
          <AppRoutes />
          <ToastContainer
            position="top-center"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={true}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

