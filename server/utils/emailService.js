const nodemailer = require('nodemailer');

let transporter = null;

const initEmailService = () => {
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    console.log('✅ Email service initialized');
  } else {
    console.log('⚠️ Email service not configured - emails will be logged only');
  }
};

const sendEmail = async (to, subject, html, text = '') => {
  if (!transporter) {
    console.log('📧 Email (not sent - no config):', { to, subject });
    return { success: false, message: 'Email service not configured' };
  }

  try {
    const mailOptions = {
      from: `"אצל זוננשיין" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject: subject,
      html: html,
      text: text,
      encoding: 'utf8'
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
};

const sendReservationConfirmation = async (reservation, user, room) => {
  const { HDate } = require('@hebcal/core');
  const hDate = new HDate(reservation.hebrewDate.day, reservation.hebrewDate.month, reservation.hebrewDate.year);
  
  const subject = 'אישור הזמנת חדר - אצל זוננשיין';
  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; direction: rtl;">
      <h2>שלום ${user.firstName},</h2>
      <p>ההזמנה שלך אושרה בהצלחה!</p>
      <h3>פרטי ההזמנה:</h3>
      <ul>
        <li><strong>חדר:</strong> ${room.name}</li>
        <li><strong>תאריך:</strong> ${hDate.render('he')}</li>
        <li><strong>מספר מזרנים:</strong> ${reservation.numberOfMattresses}</li>
        <li><strong>מספר עריסות:</strong> ${reservation.numberOfCribs}</li>
        <li><strong>עזרה בהכנת אוכל:</strong> ${reservation.helpWithFood ? 'כן' : 'לא'}</li>
      </ul>
      <p>נשמח לראותכם!</p>
      <p>בברכה,<br>משפחת זוננשיין</p>
    </div>
  `;

  const emails = [user.email].filter(Boolean);
  if (emails.length > 0) {
    await sendEmail(emails, subject, html);
  }
};

const sendBirthdayEmail = async (user) => {
  const subject = 'יום הולדת שמח! 🎂';
  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; direction: rtl;">
      <h2>יום הולדת שמח ${user.firstName}!</h2>
      <p>משפחת זוננשיין מאחלת לך יום הולדת שמח, בריאות ואושר!</p>
      <p>🎉🎂🎈</p>
      <p>בברכה,<br>משפחת זוננשיין</p>
    </div>
  `;

  if (user.email) {
    await sendEmail(user.email, subject, html);
  }
};

const sendEventInvitation = async (event, users) => {
  const { HDate } = require('@hebcal/core');
  const hDate = event.selectedDate ? new HDate(
    event.selectedDate.hebrewDate.day,
    event.selectedDate.hebrewDate.month,
    event.selectedDate.hebrewDate.year
  ) : null;

  const subject = `הזמנה לאירוע: ${event.name}`;
  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; direction: rtl;">
      <h2>שלום,</h2>
      <p>אתם מוזמנים לאירוע משפחתי:</p>
      <h3>${event.name}</h3>
      <p>${event.description}</p>
      ${hDate ? `<p><strong>תאריך:</strong> ${hDate.render('he')}</p>` : ''}
      ${event.location ? `<p><strong>מיקום:</strong> ${event.location}</p>` : ''}
      <p>בברכה,<br>משפחת זוננשיין</p>
    </div>
  `;

  const emails = users.map(u => u.email).filter(Boolean);
  if (emails.length > 0) {
    await sendEmail(emails, subject, html);
  }
};

// Initialize on load
initEmailService();

module.exports = {
  sendEmail,
  sendReservationConfirmation,
  sendBirthdayEmail,
  sendEventInvitation,
  initEmailService
};

