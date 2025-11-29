const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'אין הרשאה, נא להתחבר' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret-key');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'משתמש לא נמצא' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'טוקן לא תקין' });
  }
};

const isParent = async (req, res, next) => {
  if (!req.user.isParent) {
    return res.status(403).json({ message: 'אין הרשאה - רק להורים' });
  }
  next();
};

module.exports = { auth, isParent };

