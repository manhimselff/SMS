# Phase 2: JWT Authentication & Role-Based Access Control

## 🎉 Implementation Complete!

Phase 2 has been successfully implemented with a complete JWT-based authentication system and role-based access control.

---

## 🔐 Backend Implementation

### **Authentication System**

#### **API Endpoints**

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user (Admin, Teacher, Student) |
| POST | `/api/auth/login` | Public | Login and receive JWT token |
| GET | `/api/auth/me` | Private | Get current user information |

#### **Protected Dashboard Endpoints**

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard/admin` | Admin Only | Admin dashboard data |
| GET | `/api/dashboard/teacher` | Teacher Only | Teacher dashboard data |
| GET | `/api/dashboard/student` | Student Only | Student dashboard data |

### **Authentication Flow**

1. **Registration**
   - User submits email, password, and role
   - Password is hashed using bcrypt (10 salt rounds)
   - User record created in database
   - JWT token generated and returned

2. **Login**
   - User submits email and password
   - Credentials validated against database
   - Password verified using bcrypt
   - JWT token generated with user info (id, email, role)
   - Token expires in 7 days

3. **Authorization**
   - Protected routes require Bearer token in Authorization header
   - JWT middleware verifies token validity
   - User data extracted from token
   - Role-based middleware checks access permissions

### **Middleware**

#### **`authMiddleware.js`**

- **`protect`**: Verifies JWT token and attaches user to request
- **`authorize(...roles)`**: Checks if user has required role
- **`isAdmin`**: Shortcut for admin-only routes
- **`isTeacher`**: Allows teachers (and admins)
- **`isStudent`**: Allows students (and admins)

### **Security Features**

✅ **Password Hashing**: bcrypt with 10 salt rounds  
✅ **JWT Tokens**: Signed with secret key, 7-day expiration  
✅ **Role-Based Access**: Strict permission checking  
✅ **Error Handling**: Clear 401/403 responses  
✅ **Duplicate Prevention**: Email uniqueness enforced  

---

## 🎨 Frontend Implementation

### **Pages Created**

1. **`Register.jsx`**
   - Email, password, confirm password, role dropdown
   - Client-side validation
   - Error display
   - Automatic redirect after successful registration

2. **`Login.jsx`** (Updated)
   - Email and password fields
   - Integration with AuthContext
   - Error handling
   - Role-based redirection

3. **`AdminDashboard.jsx`**
   - Full administrative access
   - User management features
   - System-wide statistics
   - Purple-themed UI

4. **`TeacherDashboard.jsx`**
   - Class management
   - Attendance tracking
   - Grade management
   - Green-themed UI

5. **`StudentDashboard.jsx`**
   - Academic progress tracking
   - Assignment submission
   - Grade viewing
   - Indigo-themed UI

### **Components**

#### **`AuthContext.jsx`**
Provides global authentication state and functions:

- **`user`**: Current user object (id, email, role)
- **`token`**: JWT token
- **`loading`**: Authentication loading state
- **`isAuthenticated`**: Boolean authentication status
- **`login(email, password)`**: Login function
- **`register(email, password, role)`**: Registration function
- **`logout()`**: Logout and clear token

#### **`ProtectedRoute.jsx`**
Wrapper component for route protection:

- Checks authentication status
- Validates user role against allowed roles
- Shows loading spinner during auth check
- Redirects to login if not authenticated
- Shows "Access Denied" if wrong role

### **Routing Structure**

```
/                           → Home (Public)
/login                      → Login (Public)
/register                   → Register (Public)
/dashboard                  → Old Dashboard (Protected)
/dashboard/admin            → Admin Dashboard (Admin Only)
/dashboard/teacher          → Teacher Dashboard (Teacher Only)
/dashboard/student          → Student Dashboard (Student Only)
```

### **Authentication Flow**

1. User visits login/register page
2. Submits credentials
3. Frontend calls backend API
4. Backend validates and returns JWT token
5. Token stored in localStorage
6. User data stored in AuthContext
7. Automatic redirect to role-specific dashboard
8. Subsequent API calls include token in headers

---

## 🧪 Testing Guide

### **1. Test User Registration**

#### **Using Postman/Thunder Client:**

```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "admin@school.com",
  "password": "admin123",
  "role": "ADMIN"
}
```

Expected Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "...",
    "email": "admin@school.com",
    "role": "ADMIN",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### **Create Test Users:**

```json
// Admin
{ "email": "admin@school.com", "password": "admin123", "role": "ADMIN" }

// Teacher
{ "email": "teacher@school.com", "password": "teacher123", "role": "TEACHER" }

// Student
{ "email": "student@school.com", "password": "student123", "role": "STUDENT" }
```

### **2. Test User Login**

```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@school.com",
  "password": "admin123"
}
```

### **3. Test Protected Routes**

```http
GET http://localhost:5000/api/dashboard/admin
Authorization: Bearer YOUR_TOKEN_HERE
```

### **4. Test Role-Based Access**

Try accessing admin dashboard with teacher token:

```http
GET http://localhost:5000/api/dashboard/admin
Authorization: Bearer TEACHER_TOKEN
```

Expected Response:
```json
{
  "success": false,
  "message": "Access denied. This route is only accessible to ADMIN"
}
```

### **5. Frontend Testing**

1. **Open Frontend**: http://localhost:3000

2. **Test Registration**:
   - Click "Register" button
   - Fill in email, password, select role
   - Submit and verify redirect to appropriate dashboard

3. **Test Login**:
   - Click "Login" button
   - Enter credentials
   - Verify redirect based on role

4. **Test Role-Based Dashboards**:
   - Login as Admin → Should see Admin Dashboard
   - Login as Teacher → Should see Teacher Dashboard
   - Login as Student → Should see Student Dashboard

5. **Test Access Control**:
   - Login as Student
   - Try to manually access `/dashboard/admin`
   - Should see "Access Denied" message

6. **Test Logout**:
   - Click logout button
   - Should redirect to home page
   - Try accessing protected route → Should redirect to login

---

## 📁 File Structure

```
backend/
├── controllers/
│   └── authController.js       # Register, login, getMe functions
├── middleware/
│   └── authMiddleware.js       # JWT verification & role checking
├── routes/
│   ├── authRoutes.js           # /api/auth routes
│   └── dashboardRoutes.js      # /api/dashboard routes
└── server.js                   # Updated with new routes

frontend/
├── src/
│   ├── components/
│   │   └── ProtectedRoute.jsx  # Route protection component
│   ├── context/
│   │   └── AuthContext.jsx     # Global auth state management
│   ├── pages/
│   │   ├── Register.jsx        # Registration page
│   │   ├── Login.jsx           # Updated login page
│   │   ├── AdminDashboard.jsx  # Admin dashboard
│   │   ├── TeacherDashboard.jsx    # Teacher dashboard
│   │   └── StudentDashboard.jsx    # Student dashboard
│   └── App.jsx                 # Updated with protected routes
```

---

## 🔑 Environment Variables

### Backend `.env`
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/school_management_db"
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here
```

⚠️ **Important**: Change `JWT_SECRET` to a strong, random string in production!

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000
```

---

## 🐛 Common Issues & Solutions

### **1. "Not authorized, no token provided"**
- **Cause**: Missing or incorrect Authorization header
- **Solution**: Ensure header format is `Authorization: Bearer YOUR_TOKEN`

### **2. "Not authorized, token invalid or expired"**
- **Cause**: Token expired (>7 days) or invalid
- **Solution**: Login again to get a new token

### **3. "Access denied. This route is only accessible to..."**
- **Cause**: User doesn't have required role
- **Solution**: Login with correct role or contact admin

### **4. "User already exists with this email"**
- **Cause**: Email already registered
- **Solution**: Use different email or login instead

### **5. Frontend shows loading spinner forever**
- **Cause**: Backend not running or CORS issue
- **Solution**: Ensure backend is running on port 5000

---

## ✅ Phase 2 Checklist

- [x] JWT-based authentication system
- [x] User registration with role selection
- [x] User login with credential validation
- [x] Password hashing with bcrypt
- [x] JWT token generation and validation
- [x] Protected API routes
- [x] Role-based authorization middleware
- [x] Admin, Teacher, Student dashboards
- [x] Frontend AuthContext for state management
- [x] Protected routes in React
- [x] Role-based access control in frontend
- [x] Automatic redirection based on roles
- [x] Logout functionality
- [x] Error handling and validation
- [x] Tailwind-styled UI components

---

## 🚀 Next Steps - Phase 3

Phase 3 will implement core school management features:

1. **Student Management**
   - CRUD operations for students
   - Student profiles with personal information
   - Enrollment management

2. **Teacher Management**
   - CRUD operations for teachers
   - Teacher profiles and qualifications
   - Subject assignments

3. **Class & Subject Management**
   - Create and manage classes
   - Subject catalog
   - Class-teacher assignments

4. **Attendance System**
   - Mark daily attendance
   - Attendance reports
   - Absence tracking

5. **Grade Management**
   - Record student grades
   - Grade calculation
   - Report cards

---

## 📞 Support

If you encounter any issues:

1. Check terminal for error messages
2. Verify environment variables are set correctly
3. Ensure PostgreSQL is running
4. Check that both backend (5000) and frontend (3000) are running
5. Clear browser cache and localStorage if needed

**Test the system thoroughly before proceeding to Phase 3!** 🎊
