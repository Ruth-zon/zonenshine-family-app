const express = require('express');
const Log = require('../models/Log');
const { auth, isParent } = require('../middleware/auth');

const router = express.Router();

// Get all logs (parents only)
router.get('/', auth, isParent, async (req, res) => {
  try {
    const logs = await Log.find()
      .populate('userId', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת הלוגים' });
  }
});

module.exports = router;

