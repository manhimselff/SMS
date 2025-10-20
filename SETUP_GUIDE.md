# School Management System - Complete Setup Guide

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **PostgreSQL** (v14 or higher)
   - Download from: https://www.postgresql.org/download/
   - Verify installation: `psql --version`

3. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

## 🚀 Quick Start Guide

### Step 1: Create PostgreSQL Database

Open your PostgreSQL client (pgAdmin or psql) and run:

```sql
CREATE DATABASE school_management_db;
```

Or using command line:
```bash
psql -U postgres
CREATE DATABASE school_management_db;
\q
```

### Step 2: Backend Setup

Open a terminal in VS Code:

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install express cors dotenv @prisma/client prisma bcrypt jsonwebtoken

# Create .env file from example
copy .env.example .env

# Edit .env file with your PostgreSQL credentials
# DATABASE_URL="postgresql://username:password@localhost:5432/school_management_db"
# Example: DATABASE_URL="postgresql://postgres:admin123@localhost:5432/school_management_db"

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Start the backend server
npm start
```

You should see:
```
🚀 Backend running on port 5000
✅ Database connected successfully!
```

### Step 3: Frontend Setup

Open a **NEW terminal** in VS Code (keep backend running):

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file (optional, uses default)
copy .env.example .env

# Start the development server
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

### Step 4: Verify Installation

1. **Backend Test:**
   - Open browser: http://localhost:5000
   - You should see: `{"message": "School Management System API Running!"}`

2. **Frontend Test:**
   - Open browser: http://localhost:3000
   - You should see the landing page with "Welcome to School Management System"

## 🔧 Troubleshooting

### Backend Issues

**Issue: Database connection failed**
- ✅ Verify PostgreSQL is running
- ✅ Check DATABASE_URL in `.env` file
- ✅ Ensure database exists: `psql -U postgres -l`
- ✅ Test connection: `psql -U postgres -d school_management_db`

**Issue: Port 5000 already in use**
- Change PORT in `.env` file to another port (e.g., 5001)
- Update frontend `.env` file: `VITE_API_URL=http://localhost:5001`

**Issue: Prisma Client not found**
- Run: `npx prisma generate`

### Frontend Issues

**Issue: Port 3000 already in use**
- The dev server will automatically use the next available port
- Or modify `vite.config.js` to use a specific port

**Issue: Tailwind styles not loading**
- Ensure `tailwind.config.js`, `postcss.config.js` exist
- Verify `@tailwind` directives in `src/index.css`
- Restart the dev server

## 📁 Project Structure Overview

```
SMS 2/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   ├── server.js              # Express server
│   ├── package.json
│   ├── .env                   # Environment variables (create this)
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx       # Landing page
│   │   │   ├── Login.jsx      # Login page
│   │   │   └── Dashboard.jsx  # Dashboard
│   │   ├── utils/
│   │   │   └── api.js         # Axios configuration
│   │   ├── App.jsx            # Main app with routing
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Global styles
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
│
└── README.md
```

## 🧪 Testing the Setup

### Test Backend API

1. Root endpoint:
   ```bash
   curl http://localhost:5000
   ```
   Expected: `{"message":"School Management System API Running!"}`

2. Health check:
   ```bash
   curl http://localhost:5000/api/health
   ```
   Expected: `{"status":"OK","timestamp":"..."}`

### Test Frontend

1. Open http://localhost:3000
2. Click "Get Started" or "Login" button
3. Navigate to login page
4. Fill dummy credentials and click "Sign in"
5. Should redirect to Dashboard

## 🗄️ Database Management

### View Database Schema
```bash
cd backend
npx prisma studio
```
This opens a GUI at http://localhost:5555 to view/edit database records.

### Create New Migration
After modifying `schema.prisma`:
```bash
npx prisma migrate dev --name description_of_changes
```

### Reset Database
```bash
npx prisma migrate reset
```
⚠️ Warning: This deletes all data!

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://username:password@localhost:5432/school_management_db"
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
```

## 🎯 Next Steps (Phase 2)

Once setup is complete, we'll implement:
1. JWT authentication
2. User registration and login
3. Role-based access control
4. Protected routes
5. Session management

## 📞 Need Help?

- Check terminal for error messages
- Verify all dependencies are installed
- Ensure PostgreSQL is running
- Check firewall settings for ports 3000 and 5000

## 🎉 Success Criteria

✅ Backend server running on port 5000  
✅ Database connection successful  
✅ Frontend running on port 3000  
✅ Navigation between pages working  
✅ Tailwind CSS styles applied  

You're ready to proceed to Phase 2! 🚀
