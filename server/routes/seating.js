const express = require('express');
const Seating = require('../models/Seating');
const Reservation = require('../models/Reservation');
const User = require('../models/User');
const { auth, isParent } = require('../middleware/auth');
const { gregorianToHebrew } = require('../utils/hebrewDate');
const Log = require('../models/Log');

const router = express.Router();

// Generate seating arrangement
router.post('/generate', auth, isParent, async (req, res) => {
  try {
    const { hebrewDate } = req.body;
    
    // Get all users
    const allUsers = await User.find({ role: { $in: ['child', 'parent'] } });
    
    // Find dad (אבא)
    const dad = allUsers.find(u => u.firstName === 'סבא' && u.lastName === 'זוננשיין');
    if (!dad) {
      return res.status(404).json({ message: 'אבא לא נמצא במערכת' });
    }

    // Find mom (אמא)
    const mom = allUsers.find(u => u.firstName === 'סבתא' && u.lastName === 'זוננשיין');
    
    // Find Binyamin
    const binyamin = allUsers.find(u => u.firstName === 'בנימין');
    
    // Separate married and single
    const married = allUsers.filter(u => u.status === 'married' && !u.isParent);
    const single = allUsers.filter(u => u.status === 'single' && !u.isParent && u.firstName !== 'בנימין');
    
    // Separate by gender (simplified - you may need to adjust based on actual data)
    const men = allUsers.filter(u => !u.isParent && u.firstName !== 'סבתא');
    const women = allUsers.filter(u => !u.isParent && u.firstName === 'סבתא' || u.firstName.includes('בת'));

    // Create seating arrangement
    const seating = {
      head: dad._id,
      left: [],
      right: [],
      bottom: []
    };

    // Right side: one single
    if (single.length > 0) {
      seating.right.push(single[0]._id);
    } else if (binyamin) {
      seating.right.push(binyamin._id);
    }

    // Left side: mom and binyamin (if single exists, otherwise binyamin goes right)
    if (mom) {
      seating.left.push(mom._id);
    }
    if (single.length > 0 && binyamin) {
      seating.left.push(binyamin._id);
    }

    // Distribute married couples together
    const remaining = allUsers.filter(u => 
      !u.isParent && 
      u._id.toString() !== dad._id.toString() &&
      !seating.left.includes(u._id) &&
      !seating.right.includes(u._id)
    );

    // Simple distribution (you may want to improve this algorithm)
    let side = 'left';
    for (const user of remaining) {
      if (side === 'left' && seating.left.length < 3) {
        seating.left.push(user._id);
      } else if (side === 'right' && seating.right.length < 3) {
        seating.right.push(user._id);
      } else {
        seating.bottom.push(user._id);
        side = side === 'left' ? 'right' : 'left';
      }
    }

    const gregorianDate = new Date(); // You should convert from Hebrew date
    const hebrewDateObj = gregorianToHebrew(gregorianDate);

    const seatingDoc = await Seating.create({
      hebrewDate: hebrewDate || hebrewDateObj,
      gregorianDate,
      createdBy: req.user._id,
      mainTable: seating,
      version: 1
    });

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'create_seating',
      entityType: 'seating',
      entityId: seatingDoc._id
    });

    const populated = await Seating.findById(seatingDoc._id)
      .populate('mainTable.head', 'firstName lastName')
      .populate('mainTable.left', 'firstName lastName')
      .populate('mainTable.right', 'firstName lastName')
      .populate('mainTable.bottom', 'firstName lastName');

    res.json(populated);
  } catch (error) {
    console.error('Generate seating error:', error);
    res.status(500).json({ message: 'שגיאה ביצירת סידור מקומות' });
  }
});

// Get seating arrangements
router.get('/', auth, async (req, res) => {
  try {
    const seatings = await Seating.find({ isActive: true })
      .populate('mainTable.head', 'firstName lastName')
      .populate('mainTable.left', 'firstName lastName')
      .populate('mainTable.right', 'firstName lastName')
      .populate('mainTable.bottom', 'firstName lastName')
      .sort({ gregorianDate: -1 });
    
    res.json(seatings);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת סידורי מקומות' });
  }
});

// Update seating arrangement
router.put('/:id', auth, isParent, async (req, res) => {
  try {
    const seating = await Seating.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    )
      .populate('mainTable.head', 'firstName lastName')
      .populate('mainTable.left', 'firstName lastName')
      .populate('mainTable.right', 'firstName lastName')
      .populate('mainTable.bottom', 'firstName lastName');

    res.json(seating);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בעדכון סידור מקומות' });
  }
});

module.exports = router;

