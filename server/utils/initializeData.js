const User = require('../models/User');
const Room = require('../models/Room');
const bcrypt = require('bcryptjs');

const initializeData = async () => {
  try {
    // Check if data already exists
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('✅ Data already initialized');
      return;
    }

    const defaultPassword = await bcrypt.hash('12345678', 10);

    // Create parents
    const zonenParent1 = await User.create({
      firstName: 'סבא',
      lastName: 'זוננשיין',
      fullName: 'סבא זוננשיין',
      hebrewBirthDate: { day: 1, month: 1, year: 5700 },
      email: 'zonen1@example.com',
      status: 'married',
      spouseName: 'סבתא זוננשיין',
      password: defaultPassword,
      role: 'parent',
      isParent: true
    });

    const zonenParent2 = await User.create({
      firstName: 'סבתא',
      lastName: 'זוננשיין',
      fullName: 'סבתא זוננשיין',
      hebrewBirthDate: { day: 1, month: 2, year: 5700 },
      email: 'zonen2@example.com',
      status: 'married',
      spouseName: 'סבא זוננשיין',
      password: defaultPassword,
      role: 'parent',
      isParent: true
    });

    const kastParent1 = await User.create({
      firstName: 'סבא',
      lastName: 'קסטנבוים',
      fullName: 'סבא קסטנבוים',
      hebrewBirthDate: { day: 1, month: 3, year: 5700 },
      email: 'kast1@example.com',
      status: 'married',
      spouseName: 'סבתא קסטנבוים',
      password: defaultPassword,
      role: 'parent',
      isParent: true
    });

    const kastParent2 = await User.create({
      firstName: 'סבתא',
      lastName: 'קסטנבוים',
      fullName: 'סבתא קסטנבוים',
      hebrewBirthDate: { day: 1, month: 4, year: 5700 },
      email: 'kast2@example.com',
      status: 'married',
      spouseName: 'סבא קסטנבוים',
      password: defaultPassword,
      role: 'parent',
      isParent: true
    });

    // Create 6 married children
    const marriedChildren = [];
    for (let i = 1; i <= 6; i++) {
      const child = await User.create({
        firstName: `ילד${i}`,
        lastName: 'זוננשיין',
        fullName: `ילד${i} זוננשיין`,
        hebrewBirthDate: { day: i, month: 5, year: 5750 + i },
        email: `child${i}@example.com`,
        status: 'married',
        spouseName: `בן/בת זוג${i}`,
        password: defaultPassword,
        role: 'child',
        parentId: zonenParent1._id
      });
      marriedChildren.push(child);
    }

    // Create 5 single children
    const singleChildren = [];
    for (let i = 1; i <= 5; i++) {
      const child = await User.create({
        firstName: `רווק${i}`,
        lastName: 'זוננשיין',
        fullName: `רווק${i} זוננשיין`,
        hebrewBirthDate: { day: i, month: 6, year: 5755 + i },
        email: `single${i}@example.com`,
        status: 'single',
        password: defaultPassword,
        role: 'child',
        parentId: zonenParent1._id
      });
      singleChildren.push(child);
    }

    // Add Binyamin (special case)
    const binyamin = await User.create({
      firstName: 'בנימין',
      lastName: 'זוננשיין',
      fullName: 'בנימין זוננשיין',
      hebrewBirthDate: { day: 15, month: 7, year: 5750 },
      email: 'binyamin@example.com',
      status: 'single',
      password: defaultPassword,
      role: 'child',
      parentId: zonenParent1._id
    });

    // Update parents with children
    await User.findByIdAndUpdate(zonenParent1._id, {
      children: [...marriedChildren, ...singleChildren, binyamin].map(c => c._id)
    });

    // Create rooms
    await Room.create([
      { name: 'החדר הראשון', maxMattresses: 2, maxCribs: 2 },
      { name: 'החדר השני', maxMattresses: 2, maxCribs: 2 },
      { name: 'החדר השלישי', maxMattresses: 2, maxCribs: 2 }
    ]);

    console.log('✅ Initial data created successfully');
  } catch (error) {
    console.error('❌ Error initializing data:', error);
  }
};

module.exports = initializeData;

