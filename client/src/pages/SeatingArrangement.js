import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getHebrewDateString, getNextTwoWeeks } from '../utils/hebrewDate';

const SeatingArrangement = () => {
  const { user } = useAuth();
  const [seatings, setSeatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchSeatings();
  }, []);

  const fetchSeatings = async () => {
    try {
      const response = await api.get('/seating');
      setSeatings(response.data);
    } catch (error) {
      toast.error('שגיאה בטעינת סידורי המקומות');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedDate) {
      toast.error('נא לבחור תאריך');
      return;
    }

    try {
      await api.post('/seating/generate', { hebrewDate: selectedDate });
      toast.success('סידור מקומות נוצר בהצלחה');
      setShowGenerateModal(false);
      fetchSeatings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'שגיאה ביצירת סידור מקומות');
    }
  };

  const handlePrint = (seating) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html dir="rtl">
        <head>
          <title>סידור מקומות</title>
          <style>
            body { font-family: Arial; direction: rtl; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            td { border: 1px solid #ccc; padding: 10px; text-align: center; }
            .head { background: #f0f0f0; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>סידור מקומות - ${getHebrewDateString(
            seating.hebrewDate.day,
            seating.hebrewDate.month,
            seating.hebrewDate.year
          )}</h1>
          <table>
            <tr>
              <td colspan="3" class="head">${seating.mainTable.head?.fullName || ''}</td>
            </tr>
            <tr>
              <td>${seating.mainTable.left.map(u => u.fullName).join('<br>')}</td>
              <td></td>
              <td>${seating.mainTable.right.map(u => u.fullName).join('<br>')}</td>
            </tr>
            <tr>
              <td colspan="3">${seating.mainTable.bottom.map(u => u.fullName).join(' | ')}</td>
            </tr>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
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

  if (!user?.isParent) {
    return (
      <Layout>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <p className="text-gray-600">רק להורים יש גישה לסידור מקומות</p>
        </div>
      </Layout>
    );
  }

  const availableDates = getNextTwoWeeks();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">סידור מקומות לשולחן</h1>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition"
          >
            + צור סידור מקומות
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {seatings.map((seating) => (
            <div key={seating._id} className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold">
                  {getHebrewDateString(
                    seating.hebrewDate.day,
                    seating.hebrewDate.month,
                    seating.hebrewDate.year
                  )}
                </h3>
                <button
                  onClick={() => handlePrint(seating)}
                  className="text-orange-500 hover:text-orange-600"
                >
                  הדפס
                </button>
              </div>

              <div className="space-y-4">
                <div className="text-center bg-gray-100 p-3 rounded">
                  <p className="font-bold">ראש השולחן</p>
                  <p>{seating.mainTable.head?.fullName || ''}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-orange-50 p-3 rounded">
                    <p className="font-bold mb-2">ימין</p>
                    {seating.mainTable.right?.map((user, idx) => (
                      <p key={idx}>{user.fullName}</p>
                    ))}
                  </div>
                  <div className="bg-amber-50 p-3 rounded">
                    <p className="font-bold mb-2">שמאל</p>
                    {seating.mainTable.left?.map((user, idx) => (
                      <p key={idx}>{user.fullName}</p>
                    ))}
                  </div>
                </div>
                {seating.mainTable.bottom && seating.mainTable.bottom.length > 0 && (
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="font-bold mb-2">תחתית</p>
                    {seating.mainTable.bottom.map((user, idx) => (
                      <span key={idx} className="ml-2">{user.fullName}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {seatings.length === 0 && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <p className="text-gray-500 text-lg">אין סידורי מקומות עדיין</p>
          </div>
        )}

        {/* Generate Modal */}
        {showGenerateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">צור סידור מקומות</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">תאריך</label>
                  <select
                    value={selectedDate ? JSON.stringify(selectedDate) : ''}
                    onChange={(e) => setSelectedDate(e.target.value ? JSON.parse(e.target.value) : null)}
                    className="w-full px-4 py-2 border rounded-lg"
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
                <div className="flex space-x-reverse space-x-4">
                  <button
                    onClick={handleGenerate}
                    className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600"
                  >
                    צור
                  </button>
                  <button
                    onClick={() => setShowGenerateModal(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                  >
                    ביטול
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default SeatingArrangement;

