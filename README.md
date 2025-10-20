# School Management System

A comprehensive School Management System built with modern web technologies.

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend
- Node.js
- Express
- Prisma ORM
- PostgreSQL
- JWT Authentication (Phase 2)

## Project Structure

```
school-management-system/
├── backend/          # Node.js + Express + Prisma
│   ├── server.js     # Main server file
│   ├── prisma/       # Database schema and migrations
│   └── package.json
└── frontend/         # React + Vite + Tailwind
    ├── src/
    │   ├── pages/    # Page components
    │   ├── utils/    # Utilities and API config
    │   └── App.jsx   # Main app component
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install express cors dotenv @prisma/client prisma bcrypt jsonwebtoken
   ```

3. Initialize Prisma (if not already done):
   ```bash
   npx prisma init
   ```

4. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the `DATABASE_URL` with your PostgreSQL credentials:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/school_management_db"
   ```

5. Create the database schema (after defining models in `prisma/schema.prisma`):
   ```bash
   npx prisma migrate dev --name init
   ```

6. Start the backend server:
   ```bash
   npm start
   ```
   
   The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Ensure `VITE_API_URL` points to your backend (default: `http://localhost:5000`)

4. Start the development server:
   ```bash
   npm run dev
   ```
   
   The frontend will run on `http://localhost:3000`

## Database Schema (Coming in Phase 2)

The system will include tables for:
- Users (Admin, Teachers, Students)
- Students
- Teachers
- Classes
- Subjects
- Attendance
- Grades
- Assignments

## Development Phases

### ✅ Phase 1: Project Setup (Current)
- [x] Project structure initialization
- [x] Backend with Express and Prisma
- [x] Frontend with React, Vite, and Tailwind
- [x] Basic routing and pages
- [x] Database connection test

### 🔄 Phase 2: Authentication & Authorization (Next)
- [ ] JWT-based authentication
- [ ] Role-based access control (Admin, Teacher, Student)
- [ ] User registration and login
- [ ] Protected routes
- [ ] Session management

### 📋 Phase 3: Core Features (Upcoming)
- [ ] Student management (CRUD)
- [ ] Teacher management (CRUD)
- [ ] Class and subject management
- [ ] Attendance tracking
- [ ] Grade management
- [ ] Dashboard with analytics

## API Endpoints (Phase 1)

- `GET /` - API status check
- `GET /api/health` - Health check

## Contributing

This is a work in progress. More features will be added in subsequent phases.

## License

ISC
