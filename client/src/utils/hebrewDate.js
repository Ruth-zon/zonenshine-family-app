import { HDate } from '@hebcal/core';

// Convert Hebrew date to Gregorian
export const hebrewToGregorian = (day, month, year) => {
  try {
    const hDate = new HDate(day, month, year);
    return hDate.greg();
  } catch (error) {
    console.error('Error converting Hebrew date:', error);
    return null;
  }
};

// Convert Gregorian date to Hebrew
export const gregorianToHebrew = (date) => {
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
export const getHebrewDateString = (day, month, year) => {
  try {
    const hDate = new HDate(day, month, year);
    return hDate.render('he');
  } catch (error) {
    return `${day}/${month}/${year}`;
  }
};

// Get current Hebrew date
export const getCurrentHebrewDate = () => {
  const today = new Date();
  return gregorianToHebrew(today);
};

// Get Hebrew month name
export const getHebrewMonthName = (month) => {
  const months = [
    '', 'ניסן', 'אייר', 'סיוון', 'תמוז', 'אב', 'אלול',
    'תשרי', 'חשוון', 'כסלו', 'טבת', 'שבט', 'אדר', 'אדר ב'
  ];
  return months[month] || month;
};

// Get next two weeks dates
export const getNextTwoWeeks = () => {
  const dates = [];
  const today = new Date();
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const hebrewDate = gregorianToHebrew(date);
    if (hebrewDate) {
      dates.push({
        gregorian: date,
        hebrew: hebrewDate,
        dateString: getHebrewDateString(hebrewDate.day, hebrewDate.month, hebrewDate.year)
      });
    }
  }
  
  return dates;
};

