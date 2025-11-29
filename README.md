# אצל זוננשיין - אפליקציית ניהול משפחתית

אפליקציית ווב מלאה לניהול משפחתי בעברית עם תמיכה מלאה ב-RTL.

## תכונות עיקריות

- 👨‍👩‍👧‍👦 ניהול משתמשים משפחתי
- 🏠 הזמנות חדרים (3 חדרים, מזרנים, עריסות)
- 🪑 סידור מקומות אוטומטי לשולחן
- 🎉 ניהול אירועים משפחתיים
- 🎂 ניהול ימי הולדת עם שליחת מיילים אוטומטית
- 📧 מערכת מיילים מלאה (Nodemailer + SMTP)
- 📅 תאריכים עבריים בלבד (@hebcal/core)

## טכנולוגיות

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Nodemailer (SMTP)
- @hebcal/core

### Frontend
- React
- Tailwind CSS (RTL)
- React Router
- Axios

## התקנה

### דרישות מוקדמות
- Node.js (v14+)
- MongoDB (מקומי או Atlas)
- חשבון SMTP למיילים (Gmail או Mailtrap)

### התקנת תלויות

```bash
npm run install-all
```

### הגדרת משתני סביבה

צור קובץ `.env` בתיקיית `server/`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/zonenshine
JWT_SECRET=your-secret-key-change-this
NODE_ENV=development

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

### הרצה

```bash
# הרצה משולבת (Backend + Frontend)
npm run dev

# או בנפרד:
npm run server  # Backend בלבד
npm run client  # Frontend בלבד
```

## כניסה למערכת

- **שם משתמש**: שם פרטי (לדוגמה: "סבא", "ילד1", "רווק1")
- **סיסמה**: `12345678` (ברירת מחדל לכולם)

## מבנה המשפחה

המערכת כוללת נתוני דוגמה:
- סבא וסבתא זוננשיין (הורים)
- סבא וסבתא קסטנבוים (הורים)
- 6 ילדים נשואים
- 5 ילדים רווקים
- בנימין (מיוחד)

## API Endpoints

### Authentication
- `POST /api/auth/login` - התחברות
- `GET /api/auth/me` - משתמש נוכחי

### Users
- `GET /api/users` - כל המשתמשים (הורים בלבד)
- `GET /api/users/:id` - משתמש ספציפי
- `POST /api/users` - יצירת משתמש (הורים בלבד)
- `PUT /api/users/:id` - עדכון משתמש
- `POST /api/users/:id/children` - הוספת נכד

### Reservations
- `GET /api/reservations` - כל ההזמנות
- `GET /api/reservations/available-dates` - תאריכים זמינים
- `POST /api/reservations` - יצירת הזמנה
- `PUT /api/reservations/:id` - עדכון הזמנה
- `DELETE /api/reservations/:id` - מחיקת הזמנה

### Events
- `GET /api/events` - כל האירועים
- `GET /api/events/:id` - אירוע ספציפי
- `POST /api/events` - יצירת אירוע (הורים בלבד)
- `POST /api/events/:id/vote` - הצבעה על תאריך
- `POST /api/events/:id/food` - הוספת מאכל
- `POST /api/events/:id/messages` - שליחת הודעה

### Birthdays
- `GET /api/birthdays/by-month` - ימי הולדת לפי חודשים

### Seating
- `GET /api/seating` - סידורי מקומות
- `POST /api/seating/generate` - יצירת סידור (הורים בלבד)
- `PUT /api/seating/:id` - עדכון סידור

### Logs
- `GET /api/logs` - יומן פעולות (הורים בלבד)

## רישיון

ISC

