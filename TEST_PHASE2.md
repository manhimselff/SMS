# Phase 2 Testing Checklist

## ⚡ Quick Start Testing

### Prerequisites
- ✅ Backend running on port 5000
- ✅ Frontend running on port 3000
- ✅ PostgreSQL database connected

---

## 🧪 Manual Testing Steps

### **Test 1: User Registration**

1. Open browser: http://localhost:3000
2. Click "Register" button in navigation
3. Fill in the form:
   - Email: `admin@test.com`
   - Role: Select "Admin"
   - Password: `admin123`
   - Confirm Password: `admin123`
4. Click "Sign up"
5. **Expected**: Automatic redirect to Admin Dashboard (`/dashboard/admin`)
6. **Verify**: You see purple-themed admin dashboard with system statistics

**Repeat for other roles:**
- Teacher: `teacher@test.com` / `teacher123` → Green dashboard
- Student: `student@test.com` / `student123` → Indigo dashboard

---

### **Test 2: User Login**

1. Click "Logout" button
2. Redirected to home page
3. Click "Login" button
4. Enter credentials:
   - Email: `admin@test.com`
   - Password: `admin123`
5. Click "Sign in"
6. **Expected**: Redirect to `/dashboard/admin`
7. **Verify**: Your email is displayed in the navigation bar with role badge

---

### **Test 3: Role-Based Access Control**

**Scenario A: Try accessing admin route as student**

1. Logout if logged in
2. Login as Student (`student@test.com` / `student123`)
3. Manually navigate to: http://localhost:3000/dashboard/admin
4. **Expected**: "Access Denied" page with message
5. **Verify**: Shows your current role (STUDENT)

**Scenario B: Try accessing teacher route as student**

1. While still logged in as student
2. Navigate to: http://localhost:3000/dashboard/teacher
3. **Expected**: "Access Denied" message

**Scenario C: Admin can access all**

1. Logout and login as Admin
2. Try accessing each dashboard manually:
   - `/dashboard/admin` ✅ Should work
   - `/dashboard/teacher` ❌ Should show Access Denied (unless modified)
   - `/dashboard/student` ❌ Should show Access Denied (unless modified)

---

### **Test 4: Protected Routes**

1. Logout completely
2. Try to directly access: http://localhost:3000/dashboard/admin
3. **Expected**: Automatic redirect to `/login`
4. **Verify**: URL changes to login page

---

### **Test 5: Token Persistence**

1. Login as any user
2. Close the browser tab
3. Open a new tab
4. Navigate to: http://localhost:3000/dashboard/admin (or your role's dashboard)
5. **Expected**: Dashboard loads without requiring login
6. **Verify**: Token persists in localStorage

---

### **Test 6: Logout Functionality**

1. While logged in, click "Logout" button
2. **Expected**: Redirect to home page (`/`)
3. Try accessing protected route again
4. **Expected**: Redirect to login

---

### **Test 7: Duplicate Registration Prevention**

1. Try to register with an existing email
2. **Expected**: Error message "User already exists with this email"
3. **Verify**: Form shows error in red box

---

### **Test 8: Invalid Credentials**

1. Go to login page
2. Enter incorrect password
3. **Expected**: Error message "Invalid credentials"
4. **Verify**: User stays on login page

---

## 🔬 Backend API Testing (Optional - Using Postman)

### **1. Register User**

```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "apitest@test.com",
  "password": "test123",
  "role": "STUDENT"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "...",
    "email": "apitest@test.com",
    "role": "STUDENT",
    "token": "eyJhbGc..."
  }
}
```

### **2. Login User**

```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "apitest@test.com",
  "password": "test123"
}
```

### **3. Get Current User**

```http
GET http://localhost:5000/api/auth/me
Authorization: Bearer YOUR_TOKEN_HERE
```

### **4. Access Protected Dashboard**

```http
GET http://localhost:5000/api/dashboard/student
Authorization: Bearer YOUR_TOKEN_HERE
```

### **5. Test Unauthorized Access**

```http
GET http://localhost:5000/api/dashboard/admin
Authorization: Bearer STUDENT_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Access denied. This route is only accessible to ADMIN"
}
```

---

## ✅ Success Criteria

Mark each item when verified:

- [ ] Can register as Admin, Teacher, and Student
- [ ] Registration redirects to correct role dashboard
- [ ] Can login with correct credentials
- [ ] Login fails with incorrect credentials
- [ ] Duplicate registration shows error
- [ ] Each role sees their specific dashboard
- [ ] Cannot access other roles' dashboards
- [ ] Logout works and clears authentication
- [ ] Protected routes redirect to login when not authenticated
- [ ] Token persists across browser tabs/sessions
- [ ] Email and role displayed correctly in dashboard
- [ ] All dashboard stats and features visible
- [ ] Tailwind styles applied correctly
- [ ] No console errors in browser
- [ ] Backend returns proper HTTP status codes (401, 403, 200, 201)

---

## 🐛 Debugging Tips

### Check Browser Console
Open Developer Tools (F12) and check:
- Network tab for API calls
- Console tab for JavaScript errors
- Application tab → Local Storage for token

### Check Backend Terminal
Look for:
- API request logs
- Database connection status
- JWT validation errors

### Common Issues

**Issue**: Dashboard shows loading spinner forever  
**Fix**: Check if backend is running and accessible

**Issue**: "Access Denied" for own role  
**Fix**: Clear localStorage and login again

**Issue**: Token not persisting  
**Fix**: Check browser privacy settings (localStorage must be enabled)

**Issue**: CORS errors  
**Fix**: Ensure backend has `cors()` middleware enabled

---

## 📊 Test Summary Template

```
Date: ____________
Tester: ____________

Registration Tests:     ✅ / ❌
Login Tests:            ✅ / ❌
Role Access Tests:      ✅ / ❌
Protected Routes:       ✅ / ❌
Token Persistence:      ✅ / ❌
Logout Tests:           ✅ / ❌
Error Handling:         ✅ / ❌

Notes:
_________________________________
_________________________________
_________________________________

Overall Status: ✅ PASS / ❌ FAIL
```

---

## 🎯 Next Actions After Testing

If all tests pass:
1. ✅ Mark Phase 2 as complete
2. 📝 Document any issues found
3. 🚀 Ready to proceed to Phase 3

If tests fail:
1. 🐛 Debug and fix issues
2. 🔁 Re-run failed tests
3. 📋 Update documentation if needed

**Happy Testing!** 🎉
