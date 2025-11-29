import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getHebrewDateString } from '../utils/hebrewDate';

const FamilyManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    hebrewBirthDate: { day: 1, month: 1, year: 5784 },
    email: '',
    status: 'single',
    spouseName: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      if (user?.isParent) {
        const response = await api.get('/users');
        setUsers(response.data);
      } else {
        // Non-parents can only see themselves and their children
        const response = await api.get(`/users/${user?.id}`);
        setUsers([response.data]);
      }
    } catch (error) {
      toast.error('שגיאה בטעינת המשתמשים');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setFormData({
      firstName: '',
      lastName: '',
      hebrewBirthDate: { day: 1, month: 1, year: 5784 },
      email: '',
      status: 'single',
      spouseName: ''
    });
    setShowAddModal(true);
  };

  const handleEdit = (userData) => {
    setSelectedUser(userData);
    setFormData({
      firstName: userData.firstName,
      lastName: userData.lastName,
      hebrewBirthDate: userData.hebrewBirthDate,
      email: userData.email || '',
      status: userData.status,
      spouseName: userData.spouseName || ''
    });
    setShowEditModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (showAddModal) {
        await api.post('/users', {
          ...formData,
          parentId: user?._id || user?.id
        });
        toast.success('משתמש נוסף בהצלחה');
      } else {
        await api.put(`/users/${selectedUser._id}`, formData);
        toast.success('משתמש עודכן בהצלחה');
      }
      setShowAddModal(false);
      setShowEditModal(false);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה בשמירה');
    }
  };

  const handleAddGrandchild = async (parentId) => {
    const grandchildName = prompt('שם הנכד:');
    if (!grandchildName) return;

    try {
      await api.post(`/users/${parentId}/children`, {
        firstName: grandchildName,
        lastName: 'זוננשיין',
        hebrewBirthDate: { day: 1, month: 1, year: 5784 },
        email: ''
      });
      toast.success('נכד נוסף בהצלחה');
      fetchUsers();
    } catch (error) {
      toast.error('שגיאה בהוספת נכד');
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
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">ניהול משפחה</h1>
          {user?.isParent && (
            <button
              onClick={handleAdd}
              className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition"
            >
              + הוסף משתמש
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((userData) => (
            <div key={userData._id} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-gray-800">{userData.fullName}</h3>
                <button
                  onClick={() => handleEdit(userData)}
                  className="text-orange-500 hover:text-orange-600"
                >
                  ערוך
                </button>
              </div>
              
              <div className="space-y-2 text-gray-600">
                <p>תאריך לידה: {getHebrewDateString(
                  userData.hebrewBirthDate.day,
                  userData.hebrewBirthDate.month,
                  userData.hebrewBirthDate.year
                )}</p>
                <p>סטטוס: {userData.status === 'married' ? 'נשוי/ה' : 'רווק/ה'}</p>
                {userData.spouseName && <p>בן/בת זוג: {userData.spouseName}</p>}
                {userData.email && <p>מייל: {userData.email}</p>}
                {userData.children && userData.children.length > 0 && (
                  <div>
                    <p className="font-semibold">ילדים:</p>
                    <ul className="list-disc list-inside mr-4">
                      {userData.children.map((child, idx) => (
                        <li key={idx}>{child.fullName || child.firstName}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {user?.isParent && (
                <button
                  onClick={() => handleAddGrandchild(userData._id)}
                  className="mt-4 text-sm text-orange-500 hover:text-orange-600"
                >
                  + הוסף נכד
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add/Edit Modal */}
        {(showAddModal || showEditModal) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">
                {showAddModal ? 'הוסף משתמש' : 'ערוך משתמש'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">שם פרטי</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">שם משפחה</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                    dir="rtl"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-gray-700 mb-2">יום</label>
                    <input
                      type="number"
                      value={formData.hebrewBirthDate.day}
                      onChange={(e) => setFormData({
                        ...formData,
                        hebrewBirthDate: { ...formData.hebrewBirthDate, day: parseInt(e.target.value) }
                      })}
                      className="w-full px-4 py-2 border rounded-lg"
                      min="1"
                      max="30"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2">חודש</label>
                    <input
                      type="number"
                      value={formData.hebrewBirthDate.month}
                      onChange={(e) => setFormData({
                        ...formData,
                        hebrewBirthDate: { ...formData.hebrewBirthDate, month: parseInt(e.target.value) }
                      })}
                      className="w-full px-4 py-2 border rounded-lg"
                      min="1"
                      max="13"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2">שנה</label>
                    <input
                      type="number"
                      value={formData.hebrewBirthDate.year}
                      onChange={(e) => setFormData({
                        ...formData,
                        hebrewBirthDate: { ...formData.hebrewBirthDate, year: parseInt(e.target.value) }
                      })}
                      className="w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">מייל</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">סטטוס</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="single">רווק/ה</option>
                    <option value="married">נשוי/ה</option>
                  </select>
                </div>
                {formData.status === 'married' && (
                  <div>
                    <label className="block text-gray-700 mb-2">שם בן/בת זוג</label>
                    <input
                      type="text"
                      value={formData.spouseName}
                      onChange={(e) => setFormData({ ...formData, spouseName: e.target.value })}
                      className="w-full px-4 py-2 border rounded-lg"
                      dir="rtl"
                    />
                  </div>
                )}
                <div className="flex space-x-reverse space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600"
                  >
                    שמור
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setShowEditModal(false);
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                  >
                    ביטול
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FamilyManagement;

