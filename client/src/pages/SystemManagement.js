import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const SystemManagement = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.isParent) {
      fetchLogs();
    }
  }, [user]);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/logs');
      setLogs(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת הלוגים');
    } finally {
      setLoading(false);
    }
  };

  if (!user?.isParent) {
    return (
      <Layout>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <p className="text-gray-600">רק להורים יש גישה לניהול המערכת</p>
        </div>
      </Layout>
    );
  }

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
        <h1 className="text-3xl font-bold text-gray-800">ניהול מערכת</h1>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">יומן פעולות</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-right">תאריך</th>
                  <th className="px-4 py-2 text-right">משתמש</th>
                  <th className="px-4 py-2 text-right">פעולה</th>
                  <th className="px-4 py-2 text-right">סוג ישות</th>
                  <th className="px-4 py-2 text-right">פרטים</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="border-b">
                    <td className="px-4 py-2">
                      {new Date(log.createdAt).toLocaleString('he-IL')}
                    </td>
                    <td className="px-4 py-2">
                      {log.userId?.fullName || log.userId?.firstName || 'לא ידוע'}
                    </td>
                    <td className="px-4 py-2">{log.action}</td>
                    <td className="px-4 py-2">{log.entityType || '-'}</td>
                    <td className="px-4 py-2">
                      {log.details ? JSON.stringify(log.details) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {logs.length === 0 && (
            <p className="text-center text-gray-500 py-8">אין פעולות עדיין</p>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SystemManagement;

