const { HDate } = require('@hebcal/core');

// Convert Hebrew date to Gregorian
const hebrewToGregorian = (day, month, year) => {
  try {
    const hDate = new HDate(day, month, year);
    return hDate.greg();
  } catch (error) {
    console.error('Error converting Hebrew date:', error);
    return null;
  }
};

// Convert Gregorian date to Hebrew
const gregorianToHebrew = (date) => {
  try {
    const hDate = new HDate(date);
    return {
      day: hDate.day,
      month: hDate.month,
      year: hDate.year
    };
  } catch (error) {
    console.error('Error converting Gregorian date:', error);
    return null;
  }
};

// Get Hebrew date string
const getHebrewDateString = (day, month, year) => {
  try {
    const hDate = new HDate(day, month, year);
    return hDate.render('he');
  } catch (error) {
    return `${day}/${month}/${year}`;
  }
};

// Get current Hebrew date
const getCurrentHebrewDate = () => {
  const today = new Date();
  return gregorianToHebrew(today);
};

// Get dates for next 2 weeks
const getNextTwoWeeks = () => {
  const dates = [];
  const today = new Date();
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const hebrewDate = gregorianToHebrew(date);
    if (hebrewDate) {
      dates.push({
        gregorian: date,
        hebrew: hebrewDate
      });
    }
  }
  
  return dates;
};

// Check if date is Shabbat or Jewish holiday
const isShabbatOrHoliday = (day, month, year) => {
  try {
    const hDate = new HDate(day, month, year);
    const events = hDate.getHolidays();
    
    if (hDate.getDay() === 6) return true; // Shabbat
    
    // Major holidays
    const holidayNames = [
      'Rosh Hashana', 'Yom Kippur', 'Sukkot', 
      'Pesach', 'Shavuot', 'Shmini Atzeret', 'Simchat Torah'
    ];
    
    if (events && events.length > 0) {
      const event = events[0];
      if (holidayNames.some(name => event.desc && event.desc.includes(name))) {
        return true;
      }
    }
    
    return false;
  } catch (error) {
    return false;
  }
};

module.exports = {
  hebrewToGregorian,
  gregorianToHebrew,
  getHebrewDateString,
  getCurrentHebrewDate,
  getNextTwoWeeks,
  isShabbatOrHoliday
};

