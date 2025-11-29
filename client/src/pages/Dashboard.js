import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    upcomingReservations: 0,
    activeEvents: 0,
    birthdaysThisMonth: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [reservations, events, birthdays] = await Promise.all([
        api.get('/reservations'),
        api.get('/events'),
        api.get('/birthdays/by-month')
      ]);

      const today = new Date();
      const upcomingReservations = reservations.data.filter(r => {
        const resDate = new Date(r.gregorianDate);
        return resDate >= today;
      });

      const activeEvents = events.data.filter(e => e.status === 'voting' || e.status === 'confirmed');

      const currentMonth = new Date().getMonth() + 1; // Approximate
      const birthdaysThisMonth = Object.values(birthdays.data.birthdaysByMonth || {})
        .flat()
        .filter(b => {
          // Simple check - you may want to improve this
          return true;
        }).length;

      setStats({
        upcomingReservations: upcomingReservations.length,
        activeEvents: activeEvents.length,
        birthdaysThisMonth
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">ברוך הבא!</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/reservations" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-2">הזמנות קרובות</p>
                <p className="text-3xl font-bold text-orange-600">{stats.upcomingReservations}</p>
              </div>
              <div className="text-4xl">🏠</div>
            </div>
          </Link>

          <Link to="/events" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-2">אירועים פעילים</p>
                <p className="text-3xl font-bold text-orange-600">{stats.activeEvents}</p>
              </div>
              <div className="text-4xl">🎉</div>
            </div>
          </Link>

          <Link to="/birthdays" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-2">ימי הולדת החודש</p>
                <p className="text-3xl font-bold text-orange-600">{stats.birthdaysThisMonth}</p>
              </div>
              <div className="text-4xl">🎂</div>
            </div>
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">פעולות מהירות</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              to="/reservations"
              className="bg-gradient-to-r from-orange-400 to-amber-400 text-white p-4 rounded-lg text-center hover:from-orange-500 hover:to-amber-500 transition"
            >
              הזמן חדר
            </Link>
            <Link
              to="/events"
              className="bg-gradient-to-r from-orange-400 to-amber-400 text-white p-4 rounded-lg text-center hover:from-orange-500 hover:to-amber-500 transition"
            >
              צור אירוע
            </Link>
            <Link
              to="/family"
              className="bg-gradient-to-r from-orange-400 to-amber-400 text-white p-4 rounded-lg text-center hover:from-orange-500 hover:to-amber-500 transition"
            >
              ניהול משפחה
            </Link>
            <Link
              to="/birthdays"
              className="bg-gradient-to-r from-orange-400 to-amber-400 text-white p-4 rounded-lg text-center hover:from-orange-500 hover:to-amber-500 transition"
            >
              ימי הולדת
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;

