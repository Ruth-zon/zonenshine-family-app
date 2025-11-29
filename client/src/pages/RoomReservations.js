import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getHebrewDateString, getNextTwoWeeks } from '../utils/hebrewDate';

const RoomReservations = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [formData, setFormData] = useState({
    roomId: '',
    hebrewDate: null,
    numberOfMattresses: 0,
    numberOfCribs: 0,
    helpWithFood: false,
    userId: user?._id || user?.id
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [roomsRes, reservationsRes, datesRes] = await Promise.all([
        api.get('/rooms'),
        api.get('/reservations'),
        api.get('/reservations/available-dates')
      ]);

      setRooms(roomsRes.data);
      setReservations(reservationsRes.data);
      setAvailableDates(datesRes.data);
    } catch (error) {
      toast.error('שגיאה בטעינת הנתונים');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = () => {
    if (!user || (user.status !== 'married' && !user.isParent)) {
      toast.error('רק זוגות נשואים והורים יכולים להזמין');
      return;
    }
    setFormData({
      roomId: '',
      hebrewDate: null,
      numberOfMattresses: 0,
      numberOfCribs: 0,
      helpWithFood: false,
      userId: user._id || user.id
    });
    setShowBookingModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reservations', formData);
      toast.success('הזמנה נוצרה בהצלחה! מייל אישור נשלח');
      setShowBookingModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה ביצירת הזמנה');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק את ההזמנה?')) return;
    
    try {
      await api.delete(`/reservations/${id}`);
      toast.success('הזמנה נמחקה');
      fetchData();
    } catch (error) {
      toast.error('שגיאה במחיקת הזמנה');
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
          <h1 className="text-3xl font-bold text-gray-800">הזמנות חדרים</h1>
          {(user?.status === 'married' || user?.isParent) && (
            <button
              onClick={handleBook}
              className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition"
            >
              + הזמן חדר
            </button>
          )}
        </div>

        {/* Rooms Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {rooms.map((room) => (
            <div key={room._id} className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{room.name}</h3>
              <p className="text-gray-600">מיטה משולשת + עד 2 מזרנים/עריסות</p>
            </div>
          ))}
        </div>

        {/* Reservations List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">הזמנות קיימות</h2>
          <div className="space-y-4">
            {reservations.length === 0 ? (
              <p className="text-gray-500 text-center py-8">אין הזמנות</p>
            ) : (
              reservations.map((reservation) => (
                <div
                  key={reservation._id}
                  className="border border-gray-200 rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-lg">{reservation.userId?.fullName}</p>
                    <p className="text-gray-600">{reservation.roomId?.name}</p>
                    <p className="text-gray-600">
                      {getHebrewDateString(
                        reservation.hebrewDate.day,
                        reservation.hebrewDate.month,
                        reservation.hebrewDate.year
                      )}
                    </p>
                    <p className="text-sm text-gray-500">
                      מזרנים: {reservation.numberOfMattresses} | עריסות: {reservation.numberOfCribs}
                      {reservation.helpWithFood && ' | עזרה בהכנת אוכל'}
                    </p>
                  </div>
                  {(user?.isParent || reservation.userId?._id === (user?._id || user?.id)) && (
                    <button
                      onClick={() => handleDelete(reservation._id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      מחק
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Booking Modal */}
        {showBookingModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">הזמן חדר</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">חדר</label>
                  <select
                    value={formData.roomId}
                    onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  >
                    <option value="">בחר חדר</option>
                    {rooms.map((room) => (
                      <option key={room._id} value={room._id}>
                        {room.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">תאריך</label>
                  <select
                    value={formData.hebrewDate ? JSON.stringify(formData.hebrewDate) : ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      hebrewDate: e.target.value ? JSON.parse(e.target.value) : null
                    })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                  >
                    <option value="">בחר תאריך</option>
                    {availableDates.map((date, idx) => (
                      <option key={idx} value={JSON.stringify(date.hebrew)}>
                        {date.dateString || getHebrewDateString(
                          date.hebrew.day,
                          date.hebrew.month,
                          date.hebrew.year
                        )}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">מספר מזרנים</label>
                  <input
                    type="number"
                    value={formData.numberOfMattresses}
                    onChange={(e) => setFormData({
                      ...formData,
                      numberOfMattresses: parseInt(e.target.value) || 0
                    })}
                    className="w-full px-4 py-2 border rounded-lg"
                    min="0"
                    max="2"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">מספר עריסות</label>
                  <input
                    type="number"
                    value={formData.numberOfCribs}
                    onChange={(e) => setFormData({
                      ...formData,
                      numberOfCribs: parseInt(e.target.value) || 0
                    })}
                    className="w-full px-4 py-2 border rounded-lg"
                    min="0"
                    max="2"
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.helpWithFood}
                    onChange={(e) => setFormData({ ...formData, helpWithFood: e.target.checked })}
                    className="ml-2"
                  />
                  <label className="text-gray-700">עזרה בהכנת אוכל</label>
                </div>
                <div className="flex space-x-reverse space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600"
                  >
                    הזמן
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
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

export default RoomReservations;

