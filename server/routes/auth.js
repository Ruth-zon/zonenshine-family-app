const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Log = require('../models/Log');

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { firstName, password } = req.body;

    if (!firstName || !password) {
      return res.status(400).json({ message: 'נא למלא שם משתמש וסיסמה' });
    }

    const user = await User.findOne({ firstName });
    if (!user) {
      return res.status(401).json({ message: 'שם משתמש או סיסמה שגויים' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'שם משתמש או סיסמה שגויים' });
    }

    // Log login
    await Log.create({
      userId: user._id,
      action: 'login',
      ipAddress: req.ip
    });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isParent: user.isParent,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'שגיאה בכניסה למערכת' });
  }
});

// Get current user
router.get('/me', require('../middleware/auth').auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('children', 'firstName lastName fullName hebrewBirthDate status spouseName');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת המשתמש' });
  }
});

module.exports = router;

