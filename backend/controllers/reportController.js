import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get system-wide summary report
// @route   GET /api/reports/summary
// @access  Private (Admin, Teacher)
export const getSummaryReport = async (req, res) => {
  try {
    // Get total counts
    const totalStudents = await prisma.student.count();
    const totalTeachers = await prisma.teacher.count();
    const totalCourses = await prisma.course.count();
    const totalClasses = await prisma.class.count();

    // Get students per class
    const classesWithStudents = await prisma.class.findMany({
      include: {
        _count: {
          select: { students: true }
        },
        teacher: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    const studentsPerClass = classesWithStudents.map(cls => ({
      classId: cls.id,
      className: cls.name,
      gradeLevel: cls.gradeLevel,
      teacher: cls.teacher ? `${cls.teacher.firstName} ${cls.teacher.lastName}` : 'Unassigned',
      studentCount: cls._count.students,
      capacity: cls.capacity,
      utilizationRate: ((cls._count.students / cls.capacity) * 100).toFixed(2)
    }));

    // Get overall attendance rate
    const allAttendance = await prisma.attendance.findMany();
    const attendanceTotal = allAttendance.length;
    const attendancePresent = allAttendance.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
    const overallAttendanceRate = attendanceTotal > 0
      ? ((attendancePresent / attendanceTotal) * 100).toFixed(2)
      : 0;

    // Get attendance by class
    const attendanceByClass = await prisma.class.findMany({
      select: {
        id: true,
        name: true,
        gradeLevel: true,
        attendances: true
      }
    });

    const classAttendanceStats = attendanceByClass.map(cls => {
      const total = cls.attendances.length;
      const present = cls.attendances.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
      const rate = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

      return {
        classId: cls.id,
        className: cls.name,
        gradeLevel: cls.gradeLevel,
        attendanceRate: parseFloat(rate),
        totalRecords: total
      };
    });

    // Get average performance by course
    const coursesWithGrades = await prisma.course.findMany({
      include: {
        grades: true,
        teacher: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    const coursePerformance = coursesWithGrades.map(course => {
      const scores = course.grades.map(g => g.score);
      const average = scores.length > 0
        ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
        : 0;

      return {
        courseId: course.id,
        courseName: course.name,
        courseCode: course.code,
        teacher: course.teacher ? `${course.teacher.firstName} ${course.teacher.lastName}` : 'Unassigned',
        averageScore: parseFloat(average),
        totalStudents: course.grades.length
      };
    });

    // Get grade distribution across all courses
    const allGrades = await prisma.grade.findMany();
    const gradeDistribution = {
      A: allGrades.filter(g => g.gradeLetter === 'A').length,
      B: allGrades.filter(g => g.gradeLetter === 'B').length,
      C: allGrades.filter(g => g.gradeLetter === 'C').length,
      D: allGrades.filter(g => g.gradeLetter === 'D').length,
      F: allGrades.filter(g => g.gradeLetter === 'F').length
    };

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalStudents,
          totalTeachers,
          totalCourses,
          totalClasses,
          overallAttendanceRate: parseFloat(overallAttendanceRate)
        },
        studentsPerClass,
        classAttendanceStats,
        coursePerformance,
        gradeDistribution
      }
    });
  } catch (error) {
    console.error('Get summary report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating summary report',
      error: error.message
    });
  }
};

// @desc    Get attendance report for specific date range
// @route   GET /api/reports/attendance
// @access  Private (Admin, Teacher)
export const getAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate, classId } = req.query;

    let whereClause = {};

    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    if (classId) {
      whereClause.classId = classId;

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
            message: 'You can only view reports for your own classes'
          });
        }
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
            name: true,
            gradeLevel: true
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    // Calculate statistics
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'PRESENT').length;
    const absent = attendance.filter(a => a.status === 'ABSENT').length;
    const late = attendance.filter(a => a.status === 'LATE').length;
    const attendanceRate = total > 0 ? ((present + late) / total * 100).toFixed(2) : 0;

    // Group by date
    const byDate = attendance.reduce((acc, record) => {
      const dateKey = record.date.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = {
          date: dateKey,
          total: 0,
          present: 0,
          absent: 0,
          late: 0
        };
      }
      acc[dateKey].total++;
      acc[dateKey][record.status.toLowerCase()]++;
      return acc;
    }, {});

    const dailyStats = Object.values(byDate);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          total,
          present,
          absent,
          late,
          attendanceRate: parseFloat(attendanceRate)
        },
        dailyStats,
        records: attendance
      }
    });
  } catch (error) {
    console.error('Get attendance report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating attendance report',
      error: error.message
    });
  }
};

// @desc    Get grade report for specific term
// @route   GET /api/reports/grades
// @access  Private (Admin, Teacher)
export const getGradeReport = async (req, res) => {
  try {
    const { term, courseId } = req.query;

    let whereClause = {};

    if (term) {
      whereClause.term = term;
    }

    if (courseId) {
      whereClause.courseId = courseId;

      // If teacher, verify they teach this course
      if (req.user.role === 'TEACHER') {
        const teacher = await prisma.teacher.findUnique({
          where: { userId: req.user.id }
        });

        const course = await prisma.course.findUnique({
          where: { id: courseId }
        });

        if (!course || course.teacherId !== teacher.id) {
          return res.status(403).json({
            success: false,
            message: 'You can only view reports for your own courses'
          });
        }
      }
    }

    const grades = await prisma.grade.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true,
            credits: true
          }
        }
      }
    });

    // Calculate statistics
    const scores = grades.map(g => g.score);
    const average = scores.length > 0
      ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
      : 0;
    const highest = scores.length > 0 ? Math.max(...scores) : 0;
    const lowest = scores.length > 0 ? Math.min(...scores) : 0;

    const gradeDistribution = {
      A: grades.filter(g => g.gradeLetter === 'A').length,
      B: grades.filter(g => g.gradeLetter === 'B').length,
      C: grades.filter(g => g.gradeLetter === 'C').length,
      D: grades.filter(g => g.gradeLetter === 'D').length,
      F: grades.filter(g => g.gradeLetter === 'F').length
    };

    // Group by course
    const byCourse = grades.reduce((acc, grade) => {
      const courseKey = grade.courseId;
      if (!acc[courseKey]) {
        acc[courseKey] = {
          courseId: grade.course.id,
          courseName: grade.course.name,
          courseCode: grade.course.code,
          scores: []
        };
      }
      acc[courseKey].scores.push(grade.score);
      return acc;
    }, {});

    const courseStats = Object.values(byCourse).map(course => ({
      ...course,
      averageScore: (course.scores.reduce((a, b) => a + b, 0) / course.scores.length).toFixed(2),
      totalStudents: course.scores.length,
      highestScore: Math.max(...course.scores),
      lowestScore: Math.min(...course.scores)
    }));

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalGrades: grades.length,
          average: parseFloat(average),
          highest,
          lowest,
          gradeDistribution
        },
        courseStats,
        grades
      }
    });
  } catch (error) {
    console.error('Get grade report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating grade report',
      error: error.message
    });
  }
};

// @desc    Get teacher performance report
// @route   GET /api/reports/teacher/:teacherId
// @access  Private (Admin, Teacher - own only)
export const getTeacherReport = async (req, res) => {
  try {
    const { teacherId } = req.params;

    // Teachers can only view their own report
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      if (teacher.id !== teacherId) {
        return res.status(403).json({
          success: false,
          message: 'You can only view your own report'
        });
      }
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
      include: {
        courses: {
          include: {
            grades: true
          }
        },
        classes: {
          include: {
            _count: {
              select: { students: true }
            },
            attendances: true
          }
        }
      }
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Calculate course statistics
    const courseStats = teacher.courses.map(course => {
      const scores = course.grades.map(g => g.score);
      const average = scores.length > 0
        ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
        : 0;

      return {
        courseId: course.id,
        courseName: course.name,
        courseCode: course.code,
        totalStudents: course.grades.length,
        averageScore: parseFloat(average)
      };
    });

    // Calculate class statistics
    const classStats = teacher.classes.map(cls => {
      const total = cls.attendances.length;
      const present = cls.attendances.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
      const attendanceRate = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

      return {
        classId: cls.id,
        className: cls.name,
        gradeLevel: cls.gradeLevel,
        totalStudents: cls._count.students,
        attendanceRate: parseFloat(attendanceRate)
      };
    });

    res.status(200).json({
      success: true,
      data: {
        teacher: {
          id: teacher.id,
          firstName: teacher.firstName,
          lastName: teacher.lastName,
          subject: teacher.subject
        },
        summary: {
          totalCourses: teacher.courses.length,
          totalClasses: teacher.classes.length
        },
        courseStats,
        classStats
      }
    });
  } catch (error) {
    console.error('Get teacher report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating teacher report',
      error: error.message
    });
  }
};
