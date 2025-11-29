const express = require('express');
const Event = require('../models/Event');
const User = require('../models/User');
const { auth, isParent } = require('../middleware/auth');
const { hebrewToGregorian, gregorianToHebrew } = require('../utils/hebrewDate');
const { sendEventInvitation } = require('../utils/emailService');
const Log = require('../models/Log');

const router = express.Router();

// Get all events
router.get('/', auth, async (req, res) => {
  try {
    const events = await Event.find()
      .populate('createdBy', 'firstName lastName')
      .populate('participants', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת האירועים' });
  }
});

// Get event by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'firstName lastName')
      .populate('participants', 'firstName lastName fullName')
      .populate('proposedDates.votes.userId', 'firstName lastName')
      .populate('foodContributions.userId', 'firstName lastName');
    
    if (!event) {
      return res.status(404).json({ message: 'אירוע לא נמצא' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת האירוע' });
  }
});

// Create event (parents only)
router.post('/', auth, isParent, async (req, res) => {
  try {
    const { name, description, proposedDates, location, menu } = req.body;

    const proposedDatesWithGregorian = proposedDates.map(pd => ({
      hebrewDate: pd.hebrewDate,
      gregorianDate: hebrewToGregorian(pd.hebrewDate.day, pd.hebrewDate.month, pd.hebrewDate.year),
      votes: []
    }));

    const event = await Event.create({
      name,
      description,
      createdBy: req.user._id,
      proposedDates: proposedDatesWithGregorian,
      location,
      menu,
      status: 'voting'
    });

    // Add all children as participants
    const allChildren = await User.find({ role: 'child' });
    event.participants = allChildren.map(c => c._id);
    await event.save();

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'create_event',
      entityType: 'event',
      entityId: event._id,
      details: { name }
    });

    res.status(201).json(event);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'שגיאה ביצירת אירוע' });
  }
});

// Vote on date
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const { dateIndex, canAttend } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'אירוע לא נמצא' });
    }

    // Remove existing vote
    event.proposedDates[dateIndex].votes = event.proposedDates[dateIndex].votes.filter(
      v => v.userId.toString() !== req.user._id.toString()
    );

    // Add new vote
    event.proposedDates[dateIndex].votes.push({
      userId: req.user._id,
      canAttend
    });

    await event.save();

    // Check if all participants voted and if there's a date that works for everyone
    const allChildren = await User.find({ role: 'child' });
    const allVoted = allChildren.every(child => {
      return event.proposedDates.some(date => 
        date.votes.some(v => v.userId.toString() === child._id.toString())
      );
    });

    if (allVoted) {
      // Find date where everyone can attend
      const suitableDate = event.proposedDates.find(date => {
        return allChildren.every(child => {
          const vote = date.votes.find(v => v.userId.toString() === child._id.toString());
          return vote && vote.canAttend;
        });
      });

      if (suitableDate) {
        event.selectedDate = {
          hebrewDate: suitableDate.hebrewDate,
          gregorianDate: suitableDate.gregorianDate
        };
        event.status = 'confirmed';
        await event.save();

        // Send invitations
        await sendEventInvitation(event, allChildren);
      } else {
        // Notify parents
        const parents = await User.find({ isParent: true });
        const { sendEmail } = require('../utils/emailService');
        const parentEmails = parents.map(p => p.email).filter(Boolean);
        if (parentEmails.length > 0) {
          await sendEmail(
            parentEmails,
            'אין תאריך מתאים לאירוע',
            `<div dir="rtl"><p>לא נמצא תאריך שמתאים לכל המשתתפים לאירוע: ${event.name}</p></div>`
          );
        }
      }
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בהצבעה' });
  }
});

// Add food contribution
router.post('/:id/food', auth, async (req, res) => {
  try {
    const { item } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'אירוע לא נמצא' });
    }

    // Remove existing contribution
    event.foodContributions = event.foodContributions.filter(
      c => c.userId.toString() !== req.user._id.toString()
    );

    // Add new contribution
    event.foodContributions.push({
      userId: req.user._id,
      item
    });

    await event.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בהוספת מאכל' });
  }
});

// Add message to event chat
router.post('/:id/messages', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'אירוע לא נמצא' });
    }

    event.messages.push({
      userId: req.user._id,
      message,
      createdAt: new Date()
    });

    await event.save();
    
    const populatedEvent = await Event.findById(event._id)
      .populate('messages.userId', 'firstName lastName');
    
    res.json(populatedEvent);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בשליחת הודעה' });
  }
});

// Send group email (parents only)
router.post('/:id/send-email', auth, isParent, async (req, res) => {
  try {
    const { subject, message } = req.body;
    const event = await Event.findById(req.params.id).populate('participants');

    if (!event) {
      return res.status(404).json({ message: 'אירוע לא נמצא' });
    }

    const { sendEmail } = require('../utils/emailService');
    const emails = event.participants.map(p => p.email).filter(Boolean);
    
    if (emails.length > 0) {
      await sendEmail(
        emails,
        subject || `עדכון: ${event.name}`,
        `<div dir="rtl">${message}</div>`
      );
    }

    res.json({ message: 'מייל נשלח בהצלחה' });
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בשליחת מייל' });
  }
});

module.exports = router;

