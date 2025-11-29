const express = require('express');
const Reservation = require('../models/Reservation');
const Room = require('../models/Room');
const User = require('../models/User');
const { auth, isParent } = require('../middleware/auth');
const { hebrewToGregorian, getNextTwoWeeks } = require('../utils/hebrewDate');
const { sendReservationConfirmation } = require('../utils/emailService');
const Log = require('../models/Log');

const router = express.Router();

// Get available dates (next 2 weeks)
router.get('/available-dates', auth, async (req, res) => {
  try {
    const dates = getNextTwoWeeks();
    res.json(dates);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת התאריכים' });
  }
});

// Get all reservations
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    
    // Non-parents can only see their own reservations
    if (!req.user.isParent) {
      query.userId = req.user._id;
    }

    const reservations = await Reservation.find(query)
      .populate('userId', 'firstName lastName fullName')
      .populate('roomId', 'name')
      .sort({ gregorianDate: 1 });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת ההזמנות' });
  }
});

// Create reservation
router.post('/', auth, async (req, res) => {
  try {
    const { roomId, hebrewDate, numberOfMattresses, numberOfCribs, helpWithFood, userId } = req.body;

    // Check if user can make reservation
    const bookingUser = userId ? await User.findById(userId) : req.user;
    if (!bookingUser) {
      return res.status(404).json({ message: 'משתמש לא נמצא' });
    }

    // Only married couples and parents can book
    if (!req.user.isParent && bookingUser.status !== 'married' && !bookingUser.isParent) {
      return res.status(403).json({ message: 'רק זוגות נשואים והורים יכולים להזמין' });
    }

    // Check date is within 2 weeks
    const gregorianDate = hebrewToGregorian(hebrewDate.day, hebrewDate.month, hebrewDate.year);
    if (!gregorianDate) {
      return res.status(400).json({ message: 'תאריך לא תקין' });
    }

    const today = new Date();
    const twoWeeksFromNow = new Date(today);
    twoWeeksFromNow.setDate(today.getDate() + 14);

    if (gregorianDate < today || gregorianDate > twoWeeksFromNow) {
      return res.status(400).json({ message: 'ניתן להזמין עד שבועיים קדימה בלבד' });
    }

    // Check room availability
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'חדר לא נמצא' });
    }

    const existingReservation = await Reservation.findOne({
      roomId,
      gregorianDate: {
        $gte: new Date(gregorianDate.setHours(0, 0, 0, 0)),
        $lt: new Date(gregorianDate.setHours(23, 59, 59, 999))
      },
      status: { $ne: 'cancelled' }
    });

    if (existingReservation) {
      return res.status(400).json({ message: 'החדר תפוס בתאריך זה' });
    }

    // Check mattress/crib limits
    const totalMattresses = await Reservation.aggregate([
      {
        $match: {
          gregorianDate: {
            $gte: new Date(gregorianDate.setHours(0, 0, 0, 0)),
            $lt: new Date(gregorianDate.setHours(23, 59, 59, 999))
          },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$numberOfMattresses' }
        }
      }
    ]);

    const totalCribs = await Reservation.aggregate([
      {
        $match: {
          gregorianDate: {
            $gte: new Date(gregorianDate.setHours(0, 0, 0, 0)),
            $lt: new Date(gregorianDate.setHours(23, 59, 59, 999))
          },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$numberOfCribs' }
        }
      }
    ]);

    const currentMattresses = totalMattresses[0]?.total || 0;
    const currentCribs = totalCribs[0]?.total || 0;

    if (currentMattresses + numberOfMattresses > 6) {
      return res.status(400).json({ message: 'אין מספיק מזרנים זמינים' });
    }

    if (currentCribs + numberOfCribs > 2) {
      return res.status(400).json({ message: 'אין מספיק עריסות זמינות' });
    }

    const reservation = await Reservation.create({
      userId: bookingUser._id,
      roomId,
      hebrewDate,
      gregorianDate,
      numberOfMattresses,
      numberOfCribs,
      helpWithFood: helpWithFood || false
    });

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('userId', 'firstName lastName email')
      .populate('roomId', 'name');

    // Send confirmation emails
    await sendReservationConfirmation(populatedReservation, bookingUser, room);

    // Send to parents
    const parents = await User.find({ isParent: true });
    const parentEmails = parents.map(p => p.email).filter(Boolean);
    if (parentEmails.length > 0) {
      const { sendEmail } = require('../utils/emailService');
      const { getHebrewDateString } = require('../utils/hebrewDate');
      await sendEmail(
        parentEmails,
        'הזמנה חדשה - אצל זוננשיין',
        `<div dir="rtl"><p>הזמנה חדשה מ-${bookingUser.fullName} ל-${getHebrewDateString(hebrewDate.day, hebrewDate.month, hebrewDate.year)}</p></div>`
      );
    }

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'create_reservation',
      entityType: 'reservation',
      entityId: reservation._id,
      details: { room: room.name, date: hebrewDate }
    });

    res.status(201).json(populatedReservation);
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ message: 'שגיאה ביצירת הזמנה' });
  }
});

// Update reservation
router.put('/:id', auth, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'הזמנה לא נמצאה' });
    }

    // Check permissions
    if (!req.user.isParent && reservation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'אין הרשאה לערוך' });
    }

    const updated = await Reservation.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).populate('userId', 'firstName lastName').populate('roomId', 'name');

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'update_reservation',
      entityType: 'reservation',
      entityId: reservation._id
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בעדכון הזמנה' });
  }
});

// Delete reservation
router.delete('/:id', auth, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'הזמנה לא נמצאה' });
    }

    // Check permissions
    if (!req.user.isParent && reservation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'אין הרשאה למחוק' });
    }

    await Reservation.findByIdAndDelete(req.params.id);

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'delete_reservation',
      entityType: 'reservation',
      entityId: reservation._id
    });

    res.json({ message: 'הזמנה נמחקה בהצלחה' });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה במחיקת הזמנה' });
  }
});

module.exports = router;

