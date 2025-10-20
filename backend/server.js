import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import classRoutes from './routes/classRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import gradeRoutes from './routes/gradeRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import timetableRoutes from './routes/timetableRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import accountingRoutes from './routes/accountingRoutes.js';

dotenv.config();

console.log('✅ All routes imported successfully');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test database connection
async function testConnection() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully!');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'School Management System API Running!' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/accounting', accountingRoutes);

console.log('✅ All routes registered (Auth, Dashboard, Students, Teachers, Courses, Classes, Attendance, Grades, Reports, Notifications, Messages, Timetable, Profile, Settings, Admin, Contact, Accounting)');

// Debug route
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'API is working!',
    routes: ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/auth/me']
  });
});

// 404 handler
app.use((req, res, next) => {
  console.log(`⚠️  404: ${req.method} ${req.url}`);
  res.status(404).json({ 
    success: false,
    message: `Cannot ${req.method} ${req.url}`,
    availableRoutes: [
      'GET /',
      'GET /api/health',
      'GET /api/test',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/auth/me'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(500).json({ 
    success: false,
    message: 'Server error',
    error: err.message 
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Backend running on port ${PORT}`);
  await testConnection();
  console.log('✅ Server ready to accept requests');
  console.log('📍 Auth endpoints: POST /api/auth/register, POST /api/auth/login');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
