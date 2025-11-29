const express = require('express');
const User = require('../models/User');
const Log = require('../models/Log');
const { auth, isParent } = require('../middleware/auth');

const router = express.Router();

// Get all users (parents only)
router.get('/', auth, isParent, async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('children', 'firstName lastName');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת המשתמשים' });
  }
});

// Get user by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('children', 'firstName lastName fullName hebrewBirthDate status spouseName');
    
    if (!user) {
      return res.status(404).json({ message: 'משתמש לא נמצא' });
    }

    // Check if user can access this profile
    if (!req.user.isParent && user._id.toString() !== req.user._id.toString() && 
        !user.parentId || user.parentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'אין הרשאה' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בטעינת המשתמש' });
  }
});

// Create new user (parents only)
router.post('/', auth, isParent, async (req, res) => {
  try {
    const { firstName, lastName, hebrewBirthDate, email, status, spouseName, parentId, role } = req.body;

    const newUser = await User.create({
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      hebrewBirthDate,
      email,
      status: status || 'single',
      spouseName: spouseName || '',
      password: '12345678', // Will be hashed automatically
      parentId: parentId || req.user._id,
      role: role || 'child'
    });

    // Update parent's children list
    if (parentId) {
      await User.findByIdAndUpdate(parentId, {
        $push: { children: newUser._id }
      });
    }

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'create_user',
      entityType: 'user',
      entityId: newUser._id,
      details: { createdUser: newUser.firstName }
    });

    res.status(201).json(newUser);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'שגיאה ביצירת משתמש' });
  }
});

// Update user
router.put('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'משתמש לא נמצא' });
    }

    // Check permissions
    const canEdit = req.user.isParent || 
                   user._id.toString() === req.user._id.toString() ||
                   (user.parentId && user.parentId.toString() === req.user._id.toString());

    if (!canEdit) {
      return res.status(403).json({ message: 'אין הרשאה לערוך' });
    }

    const updates = req.body;
    if (updates.firstName || updates.lastName) {
      updates.fullName = `${updates.firstName || user.firstName} ${updates.lastName || user.lastName}`;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    ).select('-password');

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'update_user',
      entityType: 'user',
      entityId: user._id,
      details: updates
    });

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בעדכון משתמש' });
  }
});

// Add grandchild
router.post('/:id/children', auth, async (req, res) => {
  try {
    const parent = await User.findById(req.params.id);
    if (!parent) {
      return res.status(404).json({ message: 'משתמש לא נמצא' });
    }

    // Check permissions
    if (!req.user.isParent && parent._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'אין הרשאה' });
    }

    const { firstName, lastName, hebrewBirthDate, email } = req.body;

    const grandchild = await User.create({
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      hebrewBirthDate,
      email,
      status: 'single',
      password: '12345678',
      parentId: parent._id,
      role: 'grandchild'
    });

    await User.findByIdAndUpdate(parent._id, {
      $push: { children: grandchild._id }
    });

    // Log action
    await Log.create({
      userId: req.user._id,
      action: 'add_grandchild',
      entityType: 'user',
      entityId: grandchild._id,
      details: { parent: parent.firstName, grandchild: grandchild.firstName }
    });

    res.status(201).json(grandchild);
  } catch (error) {
    res.status(500).json({ message: 'שגיאה בהוספת נכד' });
  }
});

module.exports = router;

