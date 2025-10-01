const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { authenticateToken, authorize } = require('../middleware/auth');

// Mark attendance for multiple students
router.post('/mark', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { students, subject, class: className, date } = req.body;
    const teacherId = req.user._id;

    if (!students || !Array.isArray(students) || students.length === 0) {
      return res.status(400).json({ message: 'Students list is required' });
    }

    if (!subject || !className) {
      return res.status(400).json({ message: 'Subject and class are required' });
    }

    const attendanceRecords = students.map(student => ({
      student: student.studentId,
      teacher: teacherId,
      subject,
      class: className,
      date: date ? new Date(date) : new Date(),
      status: student.status,
      notes: student.notes || '',
      markedBy: teacherId
    }));

    // Save attendance records
    const savedRecords = await Attendance.insertMany(attendanceRecords);

    // Update student attendance statistics
    for (const record of savedRecords) {
      await updateStudentAttendanceStats(record.student, record.subject);
    }

    res.status(201).json({
      message: 'Attendance marked successfully',
      records: savedRecords,
      summary: {
        total: students.length,
        present: students.filter(s => s.status === 'present').length,
        absent: students.filter(s => s.status === 'absent').length
      }
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({
      message: 'Failed to mark attendance',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Get attendance for a specific class and date
router.get('/class/:className', authenticateToken, authorize(['teacher', 'admin', 'student']), async (req, res) => {
  try {
    const { className } = req.params;
    const { date, subject } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;

    let query = { class: className };

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    if (subject) {
      query.subject = subject;
    }

    // Students can only see their own attendance
    if (userRole === 'student') {
      query.student = userId;
    }

    // Teachers can only see attendance for their classes
    if (userRole === 'teacher') {
      query.teacher = userId;
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name email rollNumber')
      .populate('teacher', 'name email')
      .sort({ date: -1 });

    res.json({ attendance });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({
      message: 'Failed to fetch attendance',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Get attendance statistics for a student
router.get('/student/:studentId/stats', authenticateToken, authorize(['teacher', 'admin', 'student']), async (req, res) => {
  try {
    const { studentId } = req.params;
    const { subject, startDate, endDate } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Check if user can access this student's data
    if (userRole === 'student' && studentId !== userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    let query = { student: studentId };

    if (subject) {
      query.subject = subject;
    }

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(query).sort({ date: -1 });

    // Calculate statistics
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'present').length;
    const absentClasses = attendance.filter(a => a.status === 'absent').length;
    const lateClasses = attendance.filter(a => a.status === 'late').length;
    const excusedClasses = attendance.filter(a => a.status === 'excused').length;

    const attendancePercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

    // Group by subject
    const subjectStats = {};
    attendance.forEach(record => {
      if (!subjectStats[record.subject]) {
        subjectStats[record.subject] = {
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0
        };
      }
      subjectStats[record.subject].total++;
      subjectStats[record.subject][record.status]++;
    });

    // Calculate percentage for each subject
    Object.keys(subjectStats).forEach(subject => {
      const stats = subjectStats[subject];
      stats.percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
    });

    res.json({
      summary: {
        totalClasses,
        presentClasses,
        absentClasses,
        lateClasses,
        excusedClasses,
        attendancePercentage
      },
      subjectStats,
      recentAttendance: attendance.slice(0, 10) // Last 10 records
    });
  } catch (error) {
    console.error('Error fetching attendance stats:', error);
    res.status(500).json({
      message: 'Failed to fetch attendance statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Get students for a specific class (for attendance marking)
router.get('/students/:className', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { className } = req.params;

    const students = await User.find({
      role: 'student',
      class: className
    }).select('name email rollNumber class attendance');

    res.json({ students });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({
      message: 'Failed to fetch students',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Update attendance record
router.put('/:attendanceId', authenticateToken, authorize(['teacher', 'admin']), async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const { status, notes } = req.body;
    const userId = req.user._id;

    const attendance = await Attendance.findById(attendanceId);

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    // Check if user can modify this record
    if (attendance.teacher.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    attendance.status = status || attendance.status;
    attendance.notes = notes || attendance.notes;
    attendance.markedBy = userId;

    await attendance.save();

    // Update student attendance statistics
    await updateStudentAttendanceStats(attendance.student, attendance.subject);

    res.json({
      message: 'Attendance updated successfully',
      attendance
    });
  } catch (error) {
    console.error('Error updating attendance:', error);
    res.status(500).json({
      message: 'Failed to update attendance',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Helper function to update student attendance statistics
async function updateStudentAttendanceStats(studentId, subject) {
  try {
    const attendance = await Attendance.find({ student: studentId, subject });
    
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'present').length;
    const attendancePercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

    // Update user's overall attendance
    await User.findByIdAndUpdate(studentId, {
      $set: {
        [`attendance.${subject}`]: attendancePercentage,
        'attendance.overall': await calculateOverallAttendance(studentId)
      }
    });
  } catch (error) {
    console.error('Error updating student attendance stats:', error);
  }
}

// Helper function to calculate overall attendance
async function calculateOverallAttendance(studentId) {
  try {
    const attendance = await Attendance.find({ student: studentId });
    
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'present').length;
    
    return totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;
  } catch (error) {
    console.error('Error calculating overall attendance:', error);
    return 0;
  }
}

module.exports = router;
