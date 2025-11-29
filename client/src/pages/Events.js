import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getHebrewDateString, getNextTwoWeeks } from '../utils/hebrewDate';

const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    proposedDates: [],
    location: '',
    menu: ''
  });
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get('/events');
      setEvents(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת האירועים');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setFormData({
      name: '',
      description: '',
      proposedDates: [],
      location: '',
      menu: ''
    });
    setShowCreateModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', formData);
      toast.success('אירוע נוצר בהצלחה');
      setShowCreateModal(false);
      fetchEvents();
    } catch (error) {
      toast.error('שגיאה ביצירת אירוע');
    }
  };

  const handleVote = async (eventId, dateIndex, canAttend) => {
    try {
      await api.post(`/events/${eventId}/vote`, { dateIndex, canAttend });
      toast.success('הצבעה נשמרה');
      fetchEvents();
    } catch (error) {
      toast.error('שגיאה בהצבעה');
    }
  };

  const handleAddFood = async (eventId, item) => {
    try {
      await api.post(`/events/${eventId}/food`, { item });
      toast.success('מאכל נוסף');
      fetchEvents();
    } catch (error) {
      toast.error('שגיאה בהוספת מאכל');
    }
  };

  const handleSendMessage = async (eventId) => {
    if (!newMessage.trim()) return;
    
    try {
      await api.post(`/events/${eventId}/messages`, { message: newMessage });
      setNewMessage('');
      fetchEvents();
    } catch (error) {
      toast.error('שגיאה בשליחת הודעה');
    }
  };

  const availableDates = getNextTwoWeeks();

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
          <h1 className="text-3xl font-bold text-gray-800">אירועים משפחתיים</h1>
          {user?.isParent && (
            <button
              onClick={handleCreate}
              className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition"
            >
              + צור אירוע
            </button>
          )}
        </div>

        <div className="space-y-6">
          {events.map((event) => (
            <div key={event._id} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{event.name}</h2>
                  <p className="text-gray-600 mt-2">{event.description}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  event.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                  event.status === 'voting' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {event.status === 'confirmed' ? 'מאושר' :
                   event.status === 'voting' ? 'בהצבעה' : 'טיוטה'}
                </span>
              </div>

              {event.selectedDate && (
                <div className="bg-green-50 p-4 rounded-lg mb-4">
                  <p className="font-bold text-green-800">תאריך נבחר:</p>
                  <p>{getHebrewDateString(
                    event.selectedDate.hebrewDate.day,
                    event.selectedDate.hebrewDate.month,
                    event.selectedDate.hebrewDate.year
                  )}</p>
                </div>
              )}

              {event.status === 'voting' && (
                <div className="mb-4">
                  <h3 className="font-bold mb-2">תאריכים מוצעים:</h3>
                  <div className="space-y-2">
                    {event.proposedDates?.map((date, idx) => {
                      const userVote = date.votes?.find(v => v.userId?._id === (user?._id || user?.id));
                      return (
                        <div key={idx} className="border rounded-lg p-3">
                          <p className="font-semibold mb-2">
                            {getHebrewDateString(date.hebrewDate.day, date.hebrewDate.month, date.hebrewDate.year)}
                          </p>
                          <div className="flex space-x-reverse space-x-4">
                            <button
                              onClick={() => handleVote(event._id, idx, true)}
                              className={`px-4 py-2 rounded ${
                                userVote?.canAttend ? 'bg-green-500 text-white' : 'bg-gray-200'
                              }`}
                            >
                              יכול/ה
                            </button>
                            <button
                              onClick={() => handleVote(event._id, idx, false)}
                              className={`px-4 py-2 rounded ${
                                userVote && !userVote.canAttend ? 'bg-red-500 text-white' : 'bg-gray-200'
                              }`}
                            >
                              לא יכול/ה
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {event.location && (
                <p className="mb-2"><strong>מיקום:</strong> {event.location}</p>
              )}
              {event.menu && (
                <p className="mb-2"><strong>תפריט:</strong> {event.menu}</p>
              )}

              {event.foodContributions && event.foodContributions.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-bold mb-2">תרומות אוכל:</h3>
                  <ul className="list-disc list-inside mr-4">
                    {event.foodContributions.map((contrib, idx) => (
                      <li key={idx}>
                        {contrib.userId?.fullName}: {contrib.item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t pt-4 mt-4">
                <h3 className="font-bold mb-2">צאט:</h3>
                <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                  {event.messages?.map((msg, idx) => (
                    <div key={idx} className="bg-gray-50 p-2 rounded">
                      <p className="font-semibold text-sm">{msg.userId?.fullName}</p>
                      <p>{msg.message}</p>
                    </div>
                  ))}
                </div>
                <div className="flex space-x-reverse space-x-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(event._id)}
                    placeholder="כתוב הודעה..."
                    className="flex-1 px-4 py-2 border rounded-lg"
                    dir="rtl"
                  />
                  <button
                    onClick={() => handleSendMessage(event._id)}
                    className="bg-orange-500 text-white px-4 py-2 rounded-lg"
                  >
                    שלח
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {events.length === 0 && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <p className="text-gray-500 text-lg">אין אירועים עדיין</p>
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">צור אירוע</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">שם האירוע</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">תיאור</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    rows="3"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">תאריכים מוצעים</label>
                  <div className="space-y-2 max-h-40 overflow-y-auto border p-2 rounded">
                    {availableDates.map((date, idx) => (
                      <label key={idx} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.proposedDates.some(pd => 
                            pd.hebrewDate.day === date.hebrew.day &&
                            pd.hebrewDate.month === date.hebrew.month &&
                            pd.hebrewDate.year === date.hebrew.year
                          )}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                proposedDates: [...formData.proposedDates, { hebrewDate: date.hebrew }]
                              });
                            } else {
                              setFormData({
                                ...formData,
                                proposedDates: formData.proposedDates.filter(pd =>
                                  !(pd.hebrewDate.day === date.hebrew.day &&
                                    pd.hebrewDate.month === date.hebrew.month &&
                                    pd.hebrewDate.year === date.hebrew.year)
                                )
                              });
                            }
                          }}
                          className="ml-2"
                        />
                        <span>{date.dateString || getHebrewDateString(
                          date.hebrew.day,
                          date.hebrew.month,
                          date.hebrew.year
                        )}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">מיקום</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">תפריט</label>
                  <textarea
                    value={formData.menu}
                    onChange={(e) => setFormData({ ...formData, menu: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    rows="3"
                    dir="rtl"
                  />
                </div>
                <div className="flex space-x-reverse space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600"
                  >
                    צור
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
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

export default Events;

