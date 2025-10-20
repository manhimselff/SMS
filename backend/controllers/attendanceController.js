import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Mark attendance for students in a class
// @route   POST /api/attendance
// @access  Private (Admin, Teacher)
export const markAttendance = async (req, res) => {
  try {
    const { classId, date, attendanceRecords } = req.body;

    if (!classId || !date || !attendanceRecords || !Array.isArray(attendanceRecords)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide classId, date, and attendanceRecords array'
      });
    }

    // Check if class exists
    const classExists = await prisma.class.findUnique({
      where: { id: classId }
    });

    if (!classExists) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // If teacher, verify they teach this class
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      if (classExists.teacherId !== teacher.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only mark attendance for your own classes'
        });
      }
    }

    // Create or update attendance records
    const attendancePromises = attendanceRecords.map(record => {
      return prisma.attendance.upsert({
        where: {
          studentId_classId_date: {
            studentId: record.studentId,
            classId: classId,
            date: new Date(date)
          }
        },
        update: {
          status: record.status
        },
        create: {
          studentId: record.studentId,
          classId: classId,
          date: new Date(date),
          status: record.status
        }
      });
    });

    const results = await Promise.all(attendancePromises);

    res.status(200).json({
      success: true,
      message: 'Attendance marked successfully',
      data: results
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error marking attendance',
      error: error.message
    });
  }
};

// @desc    Get attendance for a class
// @route   GET /api/attendance/class/:classId
// @access  Private (Admin, Teacher)
export const getClassAttendance = async (req, res) => {
  try {
    const { classId } = req.params;
    const { date, startDate, endDate } = req.query;

    let whereClause = { classId };

    // Filter by specific date or date range
    if (date) {
      const targetDate = new Date(date);
      whereClause.date = {
        gte: new Date(targetDate.setHours(0, 0, 0, 0)),
        lt: new Date(targetDate.setHours(23, 59, 59, 999))
      };
    } else if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    // If teacher, verify they teach this class
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      const classData = await prisma.class.findUnique({
        where: { id: classId }
      });

      if (!classData || classData.teacherId !== teacher.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only view attendance for your own classes'
        });
      }
    }

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        class: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: [
        { date: 'desc' },
        { student: { firstName: 'asc' } }
      ]
    });

    res.status(200).json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get class attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching attendance',
      error: error.message
    });
  }
};

// @desc    Get attendance for a specific student
// @route   GET /api/attendance/student/:studentId
// @access  Private (Admin, Teacher, Student - own only)
export const getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate } = req.query;

    // Students can only view their own attendance
    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (student.id !== studentId) {
        return res.status(403).json({
          success: false,
          message: 'You can only view your own attendance'
        });
      }
    }

    let whereClause = { studentId };

    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        class: {
          select: {
            id: true,
            name: true,
            gradeLevel: true
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    // Calculate attendance statistics
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'PRESENT').length;
    const absent = attendance.filter(a => a.status === 'ABSENT').length;
    const late = attendance.filter(a => a.status === 'LATE').length;
    const attendanceRate = total > 0 ? ((present + late) / total * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        attendance,
        statistics: {
          total,
          present,
          absent,
          late,
          attendanceRate: parseFloat(attendanceRate)
        }
      }
    });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching student attendance',
      error: error.message
    });
  }
};

// @desc    Get attendance statistics for a class
// @route   GET /api/attendance/class/:classId/stats
// @access  Private (Admin, Teacher)
export const getClassAttendanceStats = async (req, res) => {
  try {
    const { classId } = req.params;
    const { startDate, endDate } = req.query;

    // If teacher, verify they teach this class
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      const classData = await prisma.class.findUnique({
        where: { id: classId }
      });

      if (!classData || classData.teacherId !== teacher.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only view stats for your own classes'
        });
      }
    }

    let whereClause = { classId };

    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    const attendance = await prisma.attendance.findMany({
      where: whereClause
    });

    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'PRESENT').length;
    const absent = attendance.filter(a => a.status === 'ABSENT').length;
    const late = attendance.filter(a => a.status === 'LATE').length;
    const attendanceRate = total > 0 ? ((present + late) / total * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        present,
        absent,
        late,
        attendanceRate: parseFloat(attendanceRate),
        breakdown: {
          present: total > 0 ? (present / total * 100).toFixed(2) : 0,
          absent: total > 0 ? (absent / total * 100).toFixed(2) : 0,
          late: total > 0 ? (late / total * 100).toFixed(2) : 0
        }
      }
    });
  } catch (error) {
    console.error('Get class attendance stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching attendance statistics',
      error: error.message
    });
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Private (Admin, Teacher)
export const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const attendance = await prisma.attendance.findUnique({
      where: { id },
      include: { class: true }
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    // If teacher, verify they teach this class
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      if (attendance.class.teacherId !== teacher.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete attendance for your own classes'
        });
      }
    }

    await prisma.attendance.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted successfully'
    });
  } catch (error) {
    console.error('Delete attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting attendance',
      error: error.message
    });
  }
};
