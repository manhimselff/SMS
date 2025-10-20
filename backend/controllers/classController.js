import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private
export const getClasses = async (req, res) => {
  try {
    const classes = await prisma.class.findMany({
      include: {
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            subject: true
          }
        },
        _count: {
          select: { students: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch classes',
      error: error.message
    });
  }
};

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Private
export const getClass = async (req, res) => {
  try {
    const { id } = req.params;

    const classData = await prisma.class.findUnique({
      where: { id },
      include: {
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            subject: true,
            phone: true,
            user: {
              select: { email: true }
            }
          }
        },
        students: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            gender: true,
            user: {
              select: { email: true }
            }
          },
          orderBy: {
            lastName: 'asc'
          }
        }
      }
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    res.json({
      success: true,
      data: classData
    });
  } catch (error) {
    console.error('Error fetching class:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch class',
      error: error.message
    });
  }
};

// @desc    Create new class
// @route   POST /api/classes
// @access  Private (Admin)
export const createClass = async (req, res) => {
  try {
    const { name, gradeLevel, section, academicYear, teacherId, capacity } = req.body;

    // Validation
    if (!name || !gradeLevel || !academicYear) {
      return res.status(400).json({
        success: false,
        message: 'Please provide class name, grade level, and academic year'
      });
    }

    // If teacherId provided, verify teacher exists
    if (teacherId) {
      const teacher = await prisma.teacher.findUnique({
        where: { id: teacherId }
      });

      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }
    }

    // Create class
    const classData = await prisma.class.create({
      data: {
        name,
        gradeLevel,
        section,
        academicYear,
        teacherId,
        capacity: capacity || 30
      },
      include: {
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            subject: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Class created successfully',
      data: classData
    });
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create class',
      error: error.message
    });
  }
};

// @desc    Update class
// @route   PUT /api/classes/:id
// @access  Private (Admin)
export const updateClass = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, gradeLevel, section, academicYear, teacherId, capacity } = req.body;

    // Check if class exists
    const existingClass = await prisma.class.findUnique({
      where: { id }
    });

    if (!existingClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // If teacherId provided, verify teacher exists
    if (teacherId) {
      const teacher = await prisma.teacher.findUnique({
        where: { id: teacherId }
      });

      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }
    }

    // Update class
    const classData = await prisma.class.update({
      where: { id },
      data: {
        name,
        gradeLevel,
        section,
        academicYear,
        teacherId,
        capacity
      },
      include: {
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            subject: true
          }
        },
        _count: {
          select: { students: true }
        }
      }
    });

    res.json({
      success: true,
      message: 'Class updated successfully',
      data: classData
    });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update class',
      error: error.message
    });
  }
};

// @desc    Delete class
// @route   DELETE /api/classes/:id
// @access  Private (Admin)
export const deleteClass = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if class exists
    const classData = await prisma.class.findUnique({
      where: { id },
      include: {
        _count: {
          select: { students: true }
        }
      }
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check if class has students
    if (classData._count.students > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete class with ${classData._count.students} enrolled students. Please reassign students first.`
      });
    }

    // Delete class
    await prisma.class.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Class deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete class',
      error: error.message
    });
  }
};

// @desc    Add student to class
// @route   POST /api/classes/:id/students
// @access  Private (Admin, Teacher)
export const addStudentToClass = async (req, res) => {
  try {
    const { id } = req.params;
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide studentId'
      });
    }

    // Check if class exists and has capacity
    const classData = await prisma.class.findUnique({
      where: { id },
      include: {
        _count: {
          select: { students: true }
        }
      }
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    if (classData._count.students >= classData.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Class is full'
      });
    }

    // Check if student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Add student to class
    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: { classId: id },
      include: {
        user: {
          select: { email: true }
        },
        class: {
          select: { id: true, name: true, gradeLevel: true }
        }
      }
    });

    res.json({
      success: true,
      message: 'Student added to class successfully',
      data: updatedStudent
    });
  } catch (error) {
    console.error('Error adding student to class:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add student to class',
      error: error.message
    });
  }
};

// @desc    Remove student from class
// @route   DELETE /api/classes/:id/students/:studentId
// @access  Private (Admin, Teacher)
export const removeStudentFromClass = async (req, res) => {
  try {
    const { id, studentId } = req.params;

    // Check if student is in the class
    const student = await prisma.student.findUnique({
      where: { id: studentId }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    if (student.classId !== id) {
      return res.status(400).json({
        success: false,
        message: 'Student is not in this class'
      });
    }

    // Remove student from class
    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: { classId: null }
    });

    res.json({
      success: true,
      message: 'Student removed from class successfully',
      data: updatedStudent
    });
  } catch (error) {
    console.error('Error removing student from class:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove student from class',
      error: error.message
    });
  }
};
