const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { getCurrentHebrewDate, getHebrewDateString } = require('../utils/hebrewDate');
const { sendBirthdayEmail } = require('../utils/emailService');

// Initialize cron for birthday emails (only if node-cron is available)
let cron;
try {
  cron = require('node-cron');
} catch (e) {
  console.log('node-cron not available, birthday emails will not be scheduled automatically');
}

const router = express.Router();

// Get birthdays by month
router.get('/by-month', auth, async (req, res) => {
  try {
    const users = await User.find().select('firstName lastName fullName hebrewBirthDate email');
    
    // Group by Hebrew month
    const birthdaysByMonth = {};
    
    users.forEach(user => {
      const month = user.hebrewBirthDate.month;
      if (!birthdaysByMonth[month]) {
        birthdaysByMonth[month] = [];
      }
      birthdaysByMonth[month].push({
        id: user._id,
        name: user.fullName,
        day: user.hebrewBirthDate.day,
        month: user.hebrewBirthDate.month,
        year: user.hebrewBirthDate.year,
        dateString: getHebrewDateString(
          user.hebrewBirthDate.day,
          user.hebrewBirthDate.month,
          user.hebrewBirthDate.year
        ),
        email: user.email
      });
    });

    // Sort by day within each month
    Object.keys(birthdaysByMonth).forEach(month => {
      birthdaysByMonth[month].sort((a, b) => a.day - b.day);
    });

    const currentHebrewDate = getCurrentHebrewDate();
    
    res.json({
      birthdaysByMonth,
      currentMonth: currentHebrewDate.month
    });
  } catch (error) {
    console.error('Get birthdays error:', error);
    res.status(500).json({ message: 'שגיאה בטעינת ימי הולדת' });
  }
});

// Check and send birthday emails (run daily)
const checkBirthdays = async () => {
  try {
    const currentHebrew = getCurrentHebrewDate();
    const users = await User.find({
      'hebrewBirthDate.day': currentHebrew.day,
      'hebrewBirthDate.month': currentHebrew.month
    });

    for (const user of users) {
      await sendBirthdayEmail(user);
    }
  } catch (error) {
    console.error('Birthday check error:', error);
  }
};

// Run daily at 9 AM (if cron is available)
if (cron) {
  cron.schedule('0 9 * * *', checkBirthdays);
}

module.exports = router;

