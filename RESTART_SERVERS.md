# How to Restart and Test Phase 2

## 🚀 Quick Start Commands

### Terminal 1: Backend
```bash
cd backend
npm start
```

Expected output:
```
🚀 Backend running on port 5000
✅ Database connected successfully!
```

### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE ready in xxx ms
➜ Local: http://localhost:3000/
```

---

## 🧪 Quick Test

1. Open browser: http://localhost:3000
2. Click "Register"
3. Create admin account:
   - Email: `admin@test.com`
   - Role: Admin
   - Password: `admin123`
4. Should automatically redirect to Admin Dashboard
5. Check that you see:
   - Purple-themed dashboard
   - Your email in navigation
   - "ADMIN" role badge
   - System statistics
   - Quick action buttons

---

## 📝 What Changed in Phase 2

### Backend Files Created/Modified:
- ✅ `controllers/authController.js` - Authentication logic
- ✅ `middleware/authMiddleware.js` - JWT verification
- ✅ `routes/authRoutes.js` - Auth endpoints
- ✅ `routes/dashboardRoutes.js` - Protected dashboards
- ✅ `server.js` - Added new routes

### Frontend Files Created/Modified:
- ✅ `context/AuthContext.jsx` - Global auth state
- ✅ `components/ProtectedRoute.jsx` - Route protection
- ✅ `pages/Register.jsx` - New registration page
- ✅ `pages/Login.jsx` - Updated with auth
- ✅ `pages/AdminDashboard.jsx` - Admin interface
- ✅ `pages/TeacherDashboard.jsx` - Teacher interface  
- ✅ `pages/StudentDashboard.jsx` - Student interface
- ✅ `pages/Home.jsx` - Added Register button
- ✅ `App.jsx` - Protected routes setup

---

## 🔑 Test User Accounts

Create these accounts for testing:

```javascript
// Admin
Email: admin@test.com
Password: admin123
Role: ADMIN

// Teacher  
Email: teacher@test.com
Password: teacher123
Role: TEACHER

// Student
Email: student@test.com  
Password: student123
Role: STUDENT
```

---

## ✅ Verification Checklist

- [ ] Backend starts without errors
- [ ] Frontend starts and opens in browser
- [ ] Can register new users
- [ ] Can login with credentials
- [ ] Redirects to correct dashboard based on role
- [ ] Logout button works
- [ ] Cannot access other roles' dashboards
- [ ] Token persists across page refreshes

---

## 📚 Documentation Files

- `PHASE2_DOCUMENTATION.md` - Complete Phase 2 guide
- `TEST_PHASE2.md` - Detailed testing instructions
- `README.md` - Main project documentation

---

## 🐛 Troubleshooting

**Backend won't start:**
- Check if PostgreSQL is running
- Verify `.env` file exists with correct credentials
- Run `npm install` if packages are missing

**Frontend won't start:**
- Run `npm install` in frontend folder
- Clear node_modules and run `npm install` again if needed

**Can't login:**
- Check backend terminal for errors
- Verify credentials match registered user
- Clear browser localStorage (F12 → Application → Local Storage)

**Stuck on loading:**
- Backend must be running on port 5000
- Check browser console for errors
- Verify CORS is enabled in backend

---

## 🎯 Next: Phase 3

Once Phase 2 testing is complete, we'll build:
- Student management (CRUD operations)
- Teacher management 
- Class and subject management
- Attendance tracking system
- Grade management system

**Test everything thoroughly before moving forward!** 🚀
