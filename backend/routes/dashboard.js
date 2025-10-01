const express = require('express');
const User = require('../models/User');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Get dashboard data based on user role
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    let dashboardData = {};

    // Validate user role
    if (!['admin', 'teacher', 'student'].includes(user.role)) {
      return res.status(403).json({ message: 'Invalid user role' });
    }

    switch (user.role) {
      case 'admin':
        dashboardData = await getAdminDashboard();
        break;
      case 'teacher':
        dashboardData = await getTeacherDashboard(user);
        break;
      case 'student':
        dashboardData = await getStudentDashboard(user);
        break;
      default:
        return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      },
      dashboard: dashboardData
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Admin dashboard data
async function getAdminDashboard() {
  const [
    totalUsers,
    students,
    teachers,
    admins,
    activeUsers,
    recentUsers
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ isActive: true }),
    User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt')
  ]);

  // Get registration trends (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  const recentRegistrations = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: sevenDaysAgo }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  return {
    stats: {
      totalUsers,
      students,
      teachers,
      admins,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers
    },
    recentUsers,
    registrationTrends: recentRegistrations
  };
}

// Teacher dashboard data
async function getTeacherDashboard(user) {
  const [
    totalStudents,
    recentStudents
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.find({ role: 'student' })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email profile createdAt')
  ]);

  return {
    stats: {
      totalStudents,
      // Add more teacher-specific stats here
    },
    recentStudents,
    // Add more teacher-specific data here
  };
}

// Student dashboard data
async function getStudentDashboard(user) {
  // Get student's profile information
  const studentProfile = {
    name: user.name,
    email: user.email,
    studentId: user.profile?.studentId || 'Not assigned',
    department: user.profile?.department || 'Not specified',
    year: user.profile?.year || 'Not specified',
    phone: user.profile?.phone || 'Not provided',
    bio: user.profile?.bio || 'No bio available'
  };

  return {
    profile: studentProfile,
    // Add more student-specific data here
    announcements: [
      {
        id: 1,
        title: 'Welcome to SIH Platform',
        content: 'Welcome to the Smart India Hackathon platform. Explore and participate in various challenges.',
        date: new Date().toISOString(),
        type: 'info'
      }
    ],
    upcomingEvents: [
      {
        id: 1,
        title: 'Hackathon Registration Opens',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        type: 'event'
      }
    ]
  };
}

// Get notifications for user
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    // This is a placeholder for notifications
    // In a real app, you'd have a notifications collection
    const notifications = [
      {
        id: 1,
        title: 'Welcome!',
        message: 'Welcome to the SIH platform. Complete your profile to get started.',
        type: 'info',
        read: false,
        createdAt: new Date().toISOString()
      }
    ];

    res.json({ notifications });
  } catch (error) {
    console.error('Notifications error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch notifications',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    // Placeholder for marking notification as read
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ 
      message: 'Failed to mark notification as read',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// Role-specific dashboard routes
router.get('/student', authenticateToken, authorize('student'), async (req, res) => {
  try {
    const dashboardData = await getStudentDashboard(req.user);
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar
      },
      dashboard: dashboardData
    });
  } catch (error) {
    console.error('Student dashboard error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch student dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

router.get('/teacher', authenticateToken, authorize('teacher'), async (req, res) => {
  try {
    const dashboardData = await getTeacherDashboard(req.user);
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar
      },
      dashboard: dashboardData
    });
  } catch (error) {
    console.error('Teacher dashboard error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch teacher dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

router.get('/admin', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const dashboardData = await getAdminDashboard();
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar
      },
      dashboard: dashboardData
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch admin dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
