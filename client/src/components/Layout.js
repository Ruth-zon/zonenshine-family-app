import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'דף הבית', icon: '🏠' },
    { path: '/family', label: 'ניהול משפחה', icon: '👨‍👩‍👧‍👦' },
    { path: '/reservations', label: 'הזמנות חדרים', icon: '🏠' },
    { path: '/seating', label: 'סידור מקומות', icon: '🪑' },
    { path: '/events', label: 'אירועים', icon: '🎉' },
    { path: '/birthdays', label: 'ימי הולדת', icon: '🎂' },
  ];

  if (user?.isParent) {
    navItems.push({ path: '/system', label: 'ניהול מערכת', icon: '⚙️' });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-amber-400 to-orange-400 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-reverse space-x-4">
              <h1 className="text-2xl font-bold text-white">אצל זוננשיין</h1>
            </div>
            <div className="flex items-center space-x-reverse space-x-4">
              <span className="text-white font-medium">{user?.fullName}</span>
              <button
                onClick={handleLogout}
                className="bg-white text-orange-600 px-4 py-2 rounded-lg hover:bg-orange-50 transition"
              >
                התנתק
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex space-x-reverse space-x-2 overflow-x-auto py-3">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition ${
                  location.pathname === item.path
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-orange-100'
                }`}
              >
                <span className="ml-2">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;

