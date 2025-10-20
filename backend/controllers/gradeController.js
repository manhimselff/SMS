import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to calculate grade letter from score
const calculateGradeLetter = (score) => {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

// @desc    Create or update a grade
// @route   POST /api/grades
// @access  Private (Admin, Teacher)
export const createGrade = async (req, res) => {
  try {
    const { studentId, courseId, score, term } = req.body;

    if (!studentId || !courseId || score === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide studentId, courseId, and score'
      });
    }

    // Validate score
    if (score < 0 || score > 100) {
      return res.status(400).json({
        success: false,
        message: 'Score must be between 0 and 100'
      });
    }

    // Check if student and course exist
    const student = await prisma.student.findUnique({
      where: { id: studentId }
    });

    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // If teacher, verify they teach this course
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      if (course.teacherId !== teacher.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only record grades for your own courses'
        });
      }
    }

    // Calculate grade letter
    const gradeLetter = calculateGradeLetter(score);

    // Create or update grade
    const grade = await prisma.grade.upsert({
      where: {
        studentId_courseId_term: {
          studentId,
          courseId,
          term: term || 'Fall 2024'
        }
      },
      update: {
        score,
        gradeLetter
      },
      create: {
        studentId,
        courseId,
        score,
        gradeLetter,
        term: term || 'Fall 2024'
      },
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

    res.status(201).json({
      success: true,
      message: 'Grade recorded successfully',
      data: grade
    });
  } catch (error) {
    console.error('Create grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error recording grade',
      error: error.message
    });
  }
};

// @desc    Get all grades for a course
// @route   GET /api/grades/course/:courseId
// @access  Private (Admin, Teacher)
export const getCourseGrades = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { term } = req.query;

    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // If teacher, verify they teach this course
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      if (course.teacherId !== teacher.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only view grades for your own courses'
        });
      }
    }

    let whereClause = { courseId };
    if (term) {
      whereClause.term = term;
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
      },
      orderBy: [
        { student: { lastName: 'asc' } },
        { student: { firstName: 'asc' } }
      ]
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

    res.status(200).json({
      success: true,
      data: {
        grades,
        statistics: {
          total: grades.length,
          average: parseFloat(average),
          highest,
          lowest,
          gradeDistribution
        }
      }
    });
  } catch (error) {
    console.error('Get course grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching course grades',
      error: error.message
    });
  }
};

// @desc    Get all grades for a student (Report Card)
// @route   GET /api/grades/student/:studentId
// @access  Private (Admin, Teacher, Student - own only)
export const getStudentGrades = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { term } = req.query;

    // Students can only view their own grades
    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id }
      });

      if (student.id !== studentId) {
        return res.status(403).json({
          success: false,
          message: 'You can only view your own grades'
        });
      }
    }

    let whereClause = { studentId };
    if (term) {
      whereClause.term = term;
    }

    const grades = await prisma.grade.findMany({
      where: whereClause,
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true,
            credits: true,
            teacher: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      },
      orderBy: {
        course: { name: 'asc' }
      }
    });

    // Calculate GPA
    let totalPoints = 0;
    let totalCredits = 0;

    const gradePoints = { A: 4.0, B: 3.0, C: 2.0, D: 1.0, F: 0.0 };

    grades.forEach(grade => {
      const points = gradePoints[grade.gradeLetter] || 0;
      const credits = grade.course.credits;
      totalPoints += points * credits;
      totalCredits += credits;
    });

    const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;

    // Get student info
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        class: {
          select: {
            name: true,
            gradeLevel: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      data: {
        student,
        grades,
        summary: {
          totalCourses: grades.length,
          totalCredits,
          gpa: parseFloat(gpa),
          gradeDistribution: {
            A: grades.filter(g => g.gradeLetter === 'A').length,
            B: grades.filter(g => g.gradeLetter === 'B').length,
            C: grades.filter(g => g.gradeLetter === 'C').length,
            D: grades.filter(g => g.gradeLetter === 'D').length,
            F: grades.filter(g => g.gradeLetter === 'F').length
          }
        }
      }
    });
  } catch (error) {
    console.error('Get student grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching student grades',
      error: error.message
    });
  }
};

// @desc    Update a grade
// @route   PUT /api/grades/:id
// @access  Private (Admin, Teacher)
export const updateGrade = async (req, res) => {
  try {
    const { id } = req.params;
    const { score } = req.body;

    if (score === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide score'
      });
    }

    // Validate score
    if (score < 0 || score > 100) {
      return res.status(400).json({
        success: false,
        message: 'Score must be between 0 and 100'
      });
    }

    const existingGrade = await prisma.grade.findUnique({
      where: { id },
      include: { course: true }
    });

    if (!existingGrade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found'
      });
    }

    // If teacher, verify they teach this course
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      if (existingGrade.course.teacherId !== teacher.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only update grades for your own courses'
        });
      }
    }

    const gradeLetter = calculateGradeLetter(score);

    const grade = await prisma.grade.update({
      where: { id },
      data: {
        score,
        gradeLetter
      },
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
            code: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Grade updated successfully',
      data: grade
    });
  } catch (error) {
    console.error('Update grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating grade',
      error: error.message
    });
  }
};

// @desc    Delete a grade
// @route   DELETE /api/grades/:id
// @access  Private (Admin)
export const deleteGrade = async (req, res) => {
  try {
    const { id } = req.params;

    const grade = await prisma.grade.findUnique({
      where: { id }
    });

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found'
      });
    }

    await prisma.grade.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Grade deleted successfully'
    });
  } catch (error) {
    console.error('Delete grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting grade',
      error: error.message
    });
  }
};
