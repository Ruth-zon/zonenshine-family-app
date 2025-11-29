import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { getHebrewMonthName } from '../utils/hebrewDate';

const Birthdays = () => {
  const [birthdays, setBirthdays] = useState({});
  const [currentMonth, setCurrentMonth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBirthdays();
  }, []);

  const fetchBirthdays = async () => {
    try {
      const response = await api.get('/birthdays/by-month');
      setBirthdays(response.data.birthdaysByMonth || {});
      setCurrentMonth(response.data.currentMonth);
    } catch (error) {
      toast.error('שגיאה בטעינת ימי הולדת');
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

  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">ימי הולדת</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {months.map((month) => {
            const monthBirthdays = birthdays[month] || [];
            const isCurrentMonth = month === currentMonth;

            return (
              <div
                key={month}
                className={`bg-white rounded-xl shadow-lg p-6 ${
                  isCurrentMonth ? 'ring-4 ring-orange-400' : ''
                }`}
              >
                <h2 className={`text-2xl font-bold mb-4 ${
                  isCurrentMonth ? 'text-orange-600' : 'text-gray-800'
                }`}>
                  {getHebrewMonthName(month)}
                  {isCurrentMonth && ' (החודש הנוכחי)'}
                </h2>

                {monthBirthdays.length === 0 ? (
                  <p className="text-gray-500">אין ימי הולדת בחודש זה</p>
                ) : (
                  <div className="space-y-3">
                    {monthBirthdays.map((birthday) => (
                      <div
                        key={birthday.id}
                        className="border border-gray-200 rounded-lg p-3 hover:bg-orange-50 transition"
                      >
                        <p className="font-bold text-lg">{birthday.name}</p>
                        <p className="text-gray-600">{birthday.dateString}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default Birthdays;

