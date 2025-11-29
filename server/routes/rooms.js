const express = require('express');
const Room = require('../models/Room');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all rooms
router.get('/', auth, async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת החדרים' });
  }
});

// Get room by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'חדר לא נמצא' });
    }
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת החדר' });
  }
});

module.exports = router;

