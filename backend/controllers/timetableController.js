import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all timetable entries
// @route   GET /api/timetable
// @access  Private (Admin, Teacher)
export const getAllTimetable = async (req, res) => {
  try {
    const { classId, teacherId, day } = req.query;

    let whereClause = {};

    if (classId) {
      whereClause.classId = classId;
    }

    if (teacherId) {
      whereClause.teacherId = teacherId;
    }

    if (day) {
      whereClause.day = day;
    }

    const timetable = await prisma.timetable.findMany({
      where: whereClause,
      include: {
        class: {
          select: {
            id: true,
            name: true,
            gradeLevel: true,
            section: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: [
        { day: 'asc' },
        { startTime: 'asc' }
      ]
    });

    res.status(200).json({
      success: true,
      data: timetable
    });
  } catch (error) {
    console.error('Get timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching timetable',
      error: error.message
    });
  }
};

// @desc    Get timetable for a specific class
// @route   GET /api/timetable/class/:classId
// @access  Private
export const getClassTimetable = async (req, res) => {
  try {
    const { classId } = req.params;

    const timetable = await prisma.timetable.findMany({
      where: { classId },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: [
        { day: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Group by day
    const groupedByDay = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: []
    };

    timetable.forEach(entry => {
      if (groupedByDay[entry.day]) {
        groupedByDay[entry.day].push(entry);
      }
    });

    res.status(200).json({
      success: true,
      data: {
        classId,
        timetable: groupedByDay,
        raw: timetable
      }
    });
  } catch (error) {
    console.error('Get class timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching class timetable',
      error: error.message
    });
  }
};

// @desc    Get timetable for a specific teacher
// @route   GET /api/timetable/teacher/:teacherId
// @access  Private
export const getTeacherTimetable = async (req, res) => {
  try {
    const { teacherId } = req.params;

    // Verify teacher exists
    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId }
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Teachers can only view their own timetable (unless admin)
    if (req.user.role === 'TEACHER') {
      const currentTeacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });

      if (currentTeacher.id !== teacherId) {
        return res.status(403).json({
          success: false,
          message: 'You can only view your own timetable'
        });
      }
    }

    const timetable = await prisma.timetable.findMany({
      where: { teacherId },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            gradeLevel: true,
            section: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        }
      },
      orderBy: [
        { day: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Group by day
    const groupedByDay = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: []
    };

    timetable.forEach(entry => {
      if (groupedByDay[entry.day]) {
        groupedByDay[entry.day].push(entry);
      }
    });

    res.status(200).json({
      success: true,
      data: {
        teacherId,
        teacher: {
          id: teacher.id,
          name: `${teacher.firstName} ${teacher.lastName}`
        },
        timetable: groupedByDay,
        raw: timetable
      }
    });
  } catch (error) {
    console.error('Get teacher timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching teacher timetable',
      error: error.message
    });
  }
};

// @desc    Create a timetable entry
// @route   POST /api/timetable
// @access  Private (Admin)
export const createTimetable = async (req, res) => {
  try {
    const { classId, courseId, teacherId, day, startTime, endTime } = req.body;

    if (!classId || !courseId || !teacherId || !day || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate day
    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (!validDays.includes(day)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid day. Must be Monday-Sunday'
      });
    }

    // Check if class, course, and teacher exist
    const [classExists, courseExists, teacherExists] = await Promise.all([
      prisma.class.findUnique({ where: { id: classId } }),
      prisma.course.findUnique({ where: { id: courseId } }),
      prisma.teacher.findUnique({ where: { id: teacherId } })
    ]);

    if (!classExists) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (!teacherExists) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Check for time conflicts
    const conflictingEntry = await prisma.timetable.findFirst({
      where: {
        OR: [
          // Same class, same day, overlapping time
          {
            classId,
            day,
            startTime: {
              lte: endTime
            },
            endTime: {
              gte: startTime
            }
          },
          // Same teacher, same day, overlapping time
          {
            teacherId,
            day,
            startTime: {
              lte: endTime
            },
            endTime: {
              gte: startTime
            }
          }
        ]
      }
    });

    if (conflictingEntry) {
      return res.status(400).json({
        success: false,
        message: 'Time conflict detected for this class or teacher'
      });
    }

    const timetable = await prisma.timetable.create({
      data: {
        classId,
        courseId,
        teacherId,
        day,
        startTime,
        endTime
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            gradeLevel: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Timetable entry created successfully',
      data: timetable
    });
  } catch (error) {
    console.error('Create timetable error:', error);
    
    // Handle unique constraint violation
    if (error.code === 'P2002') {
      return res.status(400).json({
        success: false,
        message: 'A timetable entry already exists for this class at this time'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error creating timetable entry',
      error: error.message
    });
  }
};

// @desc    Update a timetable entry
// @route   PUT /api/timetable/:id
// @access  Private (Admin)
export const updateTimetable = async (req, res) => {
  try {
    const { id } = req.params;
    const { courseId, teacherId, day, startTime, endTime } = req.body;

    const existingEntry = await prisma.timetable.findUnique({
      where: { id }
    });

    if (!existingEntry) {
      return res.status(404).json({
        success: false,
        message: 'Timetable entry not found'
      });
    }

    const updateData = {};

    if (courseId) updateData.courseId = courseId;
    if (teacherId) updateData.teacherId = teacherId;
    if (day) updateData.day = day;
    if (startTime) updateData.startTime = startTime;
    if (endTime) updateData.endTime = endTime;

    const updated = await prisma.timetable.update({
      where: { id },
      data: updateData,
      include: {
        class: {
          select: {
            id: true,
            name: true,
            gradeLevel: true
          }
        },
        course: {
          select: {
            id: true,
            name: true,
            code: true
          }
        },
        teacher: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Timetable entry updated successfully',
      data: updated
    });
  } catch (error) {
    console.error('Update timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating timetable entry',
      error: error.message
    });
  }
};

// @desc    Delete a timetable entry
// @route   DELETE /api/timetable/:id
// @access  Private (Admin)
export const deleteTimetable = async (req, res) => {
  try {
    const { id } = req.params;

    const timetable = await prisma.timetable.findUnique({
      where: { id }
    });

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: 'Timetable entry not found'
      });
    }

    await prisma.timetable.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Timetable entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting timetable entry',
      error: error.message
    });
  }
};
